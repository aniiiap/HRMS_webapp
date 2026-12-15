"""ASGI WebSocket handler for Bio-Park D01 / AiFace / eTimeOffice (/pub/chat) protocol."""

from __future__ import annotations

from datetime import datetime
import json
import logging

from asgiref.sync import sync_to_async
from django.conf import settings
from django.db import IntegrityError, InterfaceError, OperationalError, close_old_connections, connection
from django.utils import timezone

from employees.models import Employee

from .biometric_views import _apply_biometric_punch, _get_active_device, resolve_client_ip
from .models import BiometricDevice, BiometricPunchLog

logger = logging.getLogger(__name__)


def _now_str() -> str:
    return timezone.localtime().strftime("%Y-%m-%d %H:%M:%S")


def _extract_ws_ip(scope) -> str | None:
    client = scope.get("client")
    remote_addr = client[0] if client else None
    headers = dict(scope.get("headers") or [])
    cf_connecting_ip = headers.get(b"cf-connecting-ip")
    true_client_ip = headers.get(b"true-client-ip")
    xff = headers.get(b"x-forwarded-for")
    return resolve_client_ip(
        remote_addr,
        true_client_ip.decode("latin1") if true_client_ip else None,
        xff.decode("latin1") if xff else None,
        cf_connecting_ip.decode("latin1") if cf_connecting_ip else None,
    )


def _run_db_safe(fn):
    """Ensure stale PostgreSQL SSL connections are refreshed in ASGI WebSocket workers."""
    close_old_connections()
    try:
        return fn()
    except (OperationalError, InterfaceError):
        connection.close()
        return fn()


@sync_to_async
def _handle_reg(sn: str, client_ip: str | None) -> tuple[bool, str]:
    clean_sn = (sn or "").strip()
    if not clean_sn:
        return False, ""

    def _op():
        device = _get_active_device(clean_sn, client_ip)
        if not device:
            return False, ""
        device.last_seen_at = timezone.now()
        if client_ip:
            device.last_ip = client_ip
        device.save(update_fields=["last_seen_at", "last_ip"])
        return True, device.serial_number

    return _run_db_safe(_op)


@sync_to_async
def _handle_sendlog(sn: str, records: list, client_ip: str | None) -> tuple[bool, int]:
    clean_sn = (sn or "").strip()
    if not clean_sn:
        return False, 0

    def _op():
        device = _get_active_device(clean_sn, client_ip)
        if not device:
            return False, 0

        device.last_seen_at = timezone.now()
        if client_ip:
            device.last_ip = client_ip
        device.save(update_fields=["last_seen_at", "last_ip"])

        processed = 0
        for rec in records or []:
            if not isinstance(rec, dict):
                continue
            pin = str(rec.get("enrollid") if rec.get("enrollid") is not None else "").strip()
            ts_str = str(rec.get("time") or "").strip()
            if not pin or not ts_str:
                continue
            try:
                naive_dt = datetime.strptime(ts_str, "%Y-%m-%d %H:%M:%S")
                punched_at = timezone.make_aware(naive_dt, timezone.get_current_timezone())
            except ValueError:
                continue

            employee = (
                Employee.objects.filter(organization=device.organization, biometric_pin=pin).first()
                or Employee.objects.filter(organization=device.organization, employee_code__iexact=pin).first()
            )
            punch_status = BiometricPunchLog.STATUS_PROCESSED if employee else BiometricPunchLog.STATUS_UNMATCHED

            try:
                _, created = BiometricPunchLog.objects.get_or_create(
                    device=device,
                    pin=pin,
                    punched_at=punched_at,
                    defaults={
                        "organization": device.organization,
                        "employee": employee,
                        "punch_state": str(rec.get("inout") if rec.get("inout") is not None else "")[:16],
                        "verify_mode": str(rec.get("mode") if rec.get("mode") is not None else "")[:16],
                        "status": punch_status,
                        "raw_line": json.dumps(rec)[:500],
                    },
                )
            except IntegrityError:
                created = False

            if created and employee:
                _apply_biometric_punch(employee, punched_at, device)
            processed += 1

        return True, processed

    return _run_db_safe(_op)


@sync_to_async
def _touch_ws_device(sn: str, client_ip: str | None) -> None:
    if not sn:
        return

    def _op():
        device = _get_active_device(sn, client_ip)
        if device:
            device.last_seen_at = timezone.now()
            if client_ip:
                device.last_ip = client_ip
            device.save(update_fields=["last_seen_at", "last_ip"])

    _run_db_safe(_op)


async def biometric_ws_app(scope, receive, send):
    """ASGI WebSocket handler for /pub/chat."""
    await send({"type": "websocket.accept"})
    client_ip = _extract_ws_ip(scope)
    current_sn = ""

    while True:
        event = await receive()
        ev_type = event.get("type")
        if ev_type == "websocket.disconnect":
            break
        if ev_type != "websocket.receive":
            continue

        raw_text = event.get("text")
        if raw_text is None and event.get("bytes"):
            raw_text = event["bytes"].decode("utf-8", errors="ignore")
        if not raw_text:
            continue

        try:
            payload = json.loads(raw_text)
        except ValueError:
            continue

        cmd = str(payload.get("cmd") or "").strip().lower()
        sn = str(payload.get("sn") or current_sn).strip()

        if cmd == "reg":
            ok, matched_sn = await _handle_reg(sn, client_ip)
            if ok:
                current_sn = matched_sn
                resp = {"ret": "reg", "result": True, "cloudtime": _now_str(), "nosenduser": True}
            else:
                resp = {"ret": "reg", "result": False, "reason": "Unknown or inactive device"}
            await send({"type": "websocket.send", "text": json.dumps(resp)})

        elif cmd == "sendlog":
            records = payload.get("record") or []
            ok, count = await _handle_sendlog(sn, records, client_ip)
            if ok and not current_sn:
                current_sn = sn
            resp = {
                "ret": "sendlog",
                "result": ok,
                "count": count if ok else 0,
                "cloudtime": _now_str(),
                "access": 1,
            }
            if payload.get("logindex") is not None:
                resp["logindex"] = payload["logindex"]
            await send({"type": "websocket.send", "text": json.dumps(resp)})

        elif cmd:
            await _touch_ws_device(sn, client_ip)
            resp = {"ret": cmd, "result": True, "cloudtime": _now_str()}
            await send({"type": "websocket.send", "text": json.dumps(resp)})
