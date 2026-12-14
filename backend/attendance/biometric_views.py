"""Hardware biometric device (ADMS / iClock) receiver and management views."""

from __future__ import annotations

from datetime import datetime, timedelta
import ipaddress
import logging
import re

from django.conf import settings
from django.db import IntegrityError
from django.http import HttpResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from rest_framework import permissions, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdminOrHR
from employees.models import Employee, Organization
from employees.org_scope import filter_by_organization, organization_id_from_request

from .models import Attendance, BiometricDevice, BiometricPunchLog
from .punch_hooks import post_process_attendance_checkout
from .rule_settings import resolve_shift_rule

logger = logging.getLogger(__name__)

_TS_RE = re.compile(r"^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$")


def resolve_client_ip(
    remote_addr: str | None,
    true_client_ip: str | None = None,
    x_forwarded_for: str | None = None,
    cf_connecting_ip: str | None = None,
) -> str | None:
    """Resolve client IP, trusting proxy headers only from Render's internal proxy or TRUSTED_PROXY_IPS."""
    import os

    trusted_proxies = set(getattr(settings, "BIOMETRIC_TRUSTED_PROXY_IPS", ()))
    is_trusted_proxy = bool(remote_addr and remote_addr in trusted_proxies)

    if not is_trusted_proxy and remote_addr and os.getenv("RENDER"):
        try:
            addr = ipaddress.ip_address(remote_addr)
            is_trusted_proxy = addr.is_private or addr.is_loopback
        except ValueError:
            is_trusted_proxy = False

    if is_trusted_proxy:
        for candidate in (
            cf_connecting_ip,
            true_client_ip,
            x_forwarded_for.split(",")[0] if x_forwarded_for else None,
        ):
            cleaned = (candidate or "").strip()
            if cleaned:
                try:
                    ipaddress.ip_address(cleaned)
                    return cleaned
                except ValueError:
                    continue

    return remote_addr


def _client_ip(request) -> str | None:
    return resolve_client_ip(
        request.META.get("REMOTE_ADDR"),
        request.META.get("HTTP_TRUE_CLIENT_IP"),
        request.META.get("HTTP_X_FORWARDED_FOR"),
        request.META.get("HTTP_CF_CONNECTING_IP"),
    )


def is_device_ip_allowed(device: BiometricDevice, client_ip: str | None) -> bool:
    """Accept a source address only when it is within the device's configured ranges."""
    entries = [value.strip() for value in (device.allowed_ip_addresses or "").split(",") if value.strip()]
    if not entries:
        # Backwards-compatible for devices registered before source restrictions existed.
        return True
    if not client_ip:
        return False
    try:
        source = ipaddress.ip_address(client_ip)
        return any(source in ipaddress.ip_network(value, strict=False) for value in entries)
    except ValueError:
        return False


def _get_active_device(sn: str | None, client_ip: str | None = None) -> BiometricDevice | None:
    clean_sn = (sn or "").strip()
    if not clean_sn:
        return None
    device = (
        BiometricDevice.objects.select_related("organization")
        .filter(serial_number__iexact=clean_sn, is_active=True)
        .first()
    )
    if not device or not device.organization.is_active or not device.organization.biometric_integration_enabled:
        if device:
            logger.warning("Biometric integration disabled or org inactive for serial %s", clean_sn)
        return None
    if not is_device_ip_allowed(device, client_ip):
        logger.warning("Blocked biometric device source %s for serial %s", client_ip, clean_sn)
        return None
    return device


def _touch_device(device: BiometricDevice, request) -> None:
    device.last_seen_at = timezone.now()
    device.last_ip = _client_ip(request)
    device.save(update_fields=["last_seen_at", "last_ip"])


def _parse_attlog_line(raw_line: str):
    """Parse an ADMS ATTLOG line into (pin, aware_dt, punch_state, verify_mode) or None."""
    line = raw_line.strip()
    if not line:
        return None
    parts = [p.strip() for p in line.split("\t")] if "\t" in line else line.split()
    if len(parts) < 2:
        return None

    pin = ""
    ts_str = ""
    punch_state = ""
    verify_mode = ""

    if _TS_RE.match(parts[1]):
        pin = parts[0]
        ts_str = parts[1]
        punch_state = parts[2] if len(parts) > 2 else ""
        verify_mode = parts[3] if len(parts) > 3 else ""
    elif _TS_RE.match(parts[0]):
        ts_str = parts[0]
        pin = parts[1]
        punch_state = parts[2] if len(parts) > 2 else ""
        verify_mode = parts[3] if len(parts) > 3 else ""
    else:
        # Handle space-separated "PIN YYYY-MM-DD HH:MM:SS ..."
        if len(parts) >= 3 and _TS_RE.match(f"{parts[1]} {parts[2]}"):
            pin = parts[0]
            ts_str = f"{parts[1]} {parts[2]}"
            punch_state = parts[3] if len(parts) > 3 else ""
            verify_mode = parts[4] if len(parts) > 4 else ""
        else:
            return None

    if not pin:
        return None

    try:
        naive_dt = datetime.strptime(ts_str.replace("T", " "), "%Y-%m-%d %H:%M:%S")
        aware_dt = timezone.make_aware(naive_dt, timezone.get_current_timezone())
    except ValueError:
        return None

    return pin, aware_dt, punch_state[:16], verify_mode[:16]


def _resolve_punch_date(employee: Employee, punched_at: datetime):
    settings = resolve_shift_rule(employee)
    local_dt = timezone.localtime(punched_at)
    shift_date = local_dt.date()
    if settings.is_night_shift and local_dt.hour < 12:
        yesterday = shift_date - timedelta(days=1)
        yesterday_att = Attendance.objects.filter(employee=employee, date=yesterday).first()
        if not (yesterday_att and yesterday_att.check_in and yesterday_att.check_out):
            shift_date = yesterday
    return shift_date


def _apply_biometric_punch(employee: Employee, punched_at: datetime, device: BiometricDevice) -> None:
    shift_date = _resolve_punch_date(employee, punched_at)
    att, _ = Attendance.objects.get_or_create(employee=employee, date=shift_date)
    note_tag = f"Biometric ({device.name})"

    if not att.check_in:
        att.check_in = punched_at
        if not att.notes:
            att.notes = note_tag
        att.save(update_fields=["check_in", "notes", "updated_at"])
        return

    if punched_at < att.check_in:
        # Handle out-of-order offline device sync
        att.check_in = punched_at
        att.save(update_fields=["check_in", "updated_at"])
        return

    # Debounce accidental double-scans within 60 seconds
    if (punched_at - att.check_in).total_seconds() < 60:
        return

    if not att.check_out or punched_at > att.check_out:
        att.check_out = punched_at
        att.save(update_fields=["check_out", "updated_at"])
        post_process_attendance_checkout(att)


@csrf_exempt
def iclock_cdata(request):
    """ADMS / iClock handshake (GET) and attendance log push receiver (POST)."""
    sn = request.GET.get("SN") or request.GET.get("sn")
    device = _get_active_device(sn, _client_ip(request))
    if not device:
        return HttpResponse("ERROR: Unknown or inactive device", status=404, content_type="text/plain")

    _touch_device(device, request)

    if request.method == "GET":
        body = "\n".join([
            f"GET OPTION FROM: {device.serial_number}",
            "ATTLOGStamp=None",
            "OPERLOGStamp=9999",
            "ATTPHOTOStamp=None",
            "ErrorDelay=30",
            "Delay=10",
            "TransTimes=00:00;14:00",
            "TransInterval=1",
            "TransFlag=1111000000",
            "Realtime=1",
            "Encrypt=0",
        ])
        return HttpResponse(body, status=200, content_type="text/plain")

    if request.method != "POST":
        return HttpResponse("OK", status=200, content_type="text/plain")

    table = (request.GET.get("table") or "ATTLOG").strip().upper()
    if table != "ATTLOG":
        return HttpResponse("OK", status=200, content_type="text/plain")

    raw_body = request.body.decode("utf-8", errors="ignore")
    processed_count = 0

    for raw_line in raw_body.splitlines():
        parsed = _parse_attlog_line(raw_line)
        if not parsed:
            continue
        pin, punched_at, punch_state, verify_mode = parsed

        employee = (
            Employee.objects.filter(organization=device.organization, biometric_pin=pin).first()
            or Employee.objects.filter(organization=device.organization, employee_code__iexact=pin).first()
        )

        punch_status = (
            BiometricPunchLog.STATUS_PROCESSED if employee else BiometricPunchLog.STATUS_UNMATCHED
        )

        try:
            _, created = BiometricPunchLog.objects.get_or_create(
                device=device,
                pin=pin,
                punched_at=punched_at,
                defaults={
                    "organization": device.organization,
                    "employee": employee,
                    "punch_state": punch_state,
                    "verify_mode": verify_mode,
                    "status": punch_status,
                    "raw_line": raw_line[:500],
                },
            )
        except IntegrityError:
            created = False

        if created and employee:
            _apply_biometric_punch(employee, punched_at, device)
        processed_count += 1

    return HttpResponse(f"OK: {processed_count}", status=200, content_type="text/plain")


@csrf_exempt
def iclock_getrequest(request):
    """ADMS / iClock heartbeat & command poll endpoint."""
    sn = request.GET.get("SN") or request.GET.get("sn")
    device = _get_active_device(sn, _client_ip(request))
    if device:
        _touch_device(device, request)
    return HttpResponse("OK", status=200, content_type="text/plain")


@csrf_exempt
def iclock_devicecmd(request):
    """ADMS / iClock command acknowledgment endpoint."""
    return HttpResponse("OK", status=200, content_type="text/plain")


class BiometricDeviceSerializer(serializers.ModelSerializer):
    is_online = serializers.SerializerMethodField()

    class Meta:
        model = BiometricDevice
        fields = (
            "id",
            "organization",
            "name",
            "serial_number",
            "device_model",
            "location_name",
            "allowed_ip_addresses",
            "is_active",
            "last_seen_at",
            "last_ip",
            "is_online",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "organization", "last_seen_at", "last_ip", "is_online", "created_at", "updated_at")

    def get_is_online(self, obj):
        if not obj.last_seen_at:
            return False
        return (timezone.now() - obj.last_seen_at).total_seconds() <= 180

    def validate_serial_number(self, value):
        sn = (value or "").strip()
        if not sn:
            raise serializers.ValidationError("Serial number is required.")
        qs = BiometricDevice.objects.filter(serial_number__iexact=sn)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A device with this serial number is already registered.")
        return sn

    def validate(self, attrs):
        if self.instance is None and not (attrs.get("allowed_ip_addresses") or "").strip():
            raise serializers.ValidationError(
                {"allowed_ip_addresses": "At least one terminal public IP address or CIDR range is required."}
            )
        return super().validate(attrs)

    def validate_allowed_ip_addresses(self, value):
        entries = [entry.strip() for entry in (value or "").split(",") if entry.strip()]
        if not entries:
            if self.instance is None:
                raise serializers.ValidationError("At least one terminal public IP address or CIDR range is required.")
            return ""
        try:
            return ",".join(str(ipaddress.ip_network(entry, strict=False)) for entry in entries)
        except ValueError as exc:
            raise serializers.ValidationError("Use comma-separated IP addresses or CIDR ranges, for example 203.0.113.10 or 203.0.113.0/24.") from exc


class BiometricPunchLogSerializer(serializers.ModelSerializer):
    device_name = serializers.CharField(source="device.name", read_only=True)
    device_serial = serializers.CharField(source="device.serial_number", read_only=True)
    employee_name = serializers.SerializerMethodField()
    employee_code = serializers.CharField(source="employee.employee_code", read_only=True)

    class Meta:
        model = BiometricPunchLog
        fields = (
            "id",
            "device",
            "device_name",
            "device_serial",
            "employee",
            "employee_name",
            "employee_code",
            "pin",
            "punched_at",
            "status",
            "created_at",
        )

    def get_employee_name(self, obj):
        if not obj.employee:
            return ""
        u = obj.employee.user
        return f"{u.first_name} {u.last_name}".strip() or u.email


class BiometricDeviceViewSet(viewsets.ModelViewSet):
    queryset = BiometricDevice.objects.select_related("organization").all()
    serializer_class = BiometricDeviceSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrHR]

    def _resolve_org(self, request) -> Organization | None:
        org_id = organization_id_from_request(request)
        if not org_id and not request.user.is_superuser:
            profile = getattr(request.user, "employee_profile", None)
            org_id = getattr(profile, "organization_id", None)
        if not org_id:
            return None
        return Organization.objects.filter(pk=org_id, is_active=True).first()

    def _ensure_biometric_enabled(self, request) -> Organization:
        org = self._resolve_org(request)
        if not org:
            raise serializers.ValidationError({"detail": "Organization context is required."})
        if not org.biometric_integration_enabled:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Biometric hardware integration is not enabled for this organization.")
        return org

    def get_queryset(self):
        qs = super().get_queryset()
        org_id = organization_id_from_request(self.request)
        return filter_by_organization(qs, org_id)

    def list(self, request, *args, **kwargs):
        self._ensure_biometric_enabled(request)
        return super().list(request, *args, **kwargs)

    def perform_create(self, serializer):
        org = self._ensure_biometric_enabled(self.request)
        serializer.save(organization=org)

    def perform_update(self, serializer):
        self._ensure_biometric_enabled(self.request)
        serializer.save()

    def perform_destroy(self, instance):
        self._ensure_biometric_enabled(self.request)
        instance.delete()

    @action(detail=False, methods=["get"], url_path="recent-punches")
    def recent_punches(self, request):
        org = self._ensure_biometric_enabled(request)
        logs = (
            BiometricPunchLog.objects.filter(organization=org)
            .select_related("device", "employee", "employee__user")[:25]
        )
        return Response(BiometricPunchLogSerializer(logs, many=True).data, status=status.HTTP_200_OK)
