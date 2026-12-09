from calendar import monthrange
from datetime import date, timedelta
import csv
import io

from django.core.cache import cache
from django.db.models import Prefetch
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from accounts.models import UserRole
from accounts.notifications import notify_roles, notify_user
from accounts.async_tasks import send_html_email_async
from accounts.permissions import IsManagerOrAbove
from employees.models import Employee
from employees.org_scope import (
    filter_by_employee_org,
    filter_employees_by_org,
    organization_id_from_request,
)
from leave_management.models import LeaveRequest, LeaveStatus, LeaveType

from .log_status import day_status_for_employee
from .utils import apply_auto_clock_out, attendance_anomaly
from .rule_settings import resolve_shift_rule
from .models import Attendance, AttendanceCorrectionRequest, AttendanceCorrectionStatus, AttendanceCorrectionType
from .serializers import (
    AttendanceCorrectionCreateSerializer,
    AttendanceCorrectionRequestSerializer,
    AttendanceCorrectionReviewSerializer,
    AttendanceSerializer,
    CheckInSerializer,
    CheckOutSerializer,
)


def _format_csv_date(value):
    if not value:
        return ""
    return value.strftime("%d-%b-%Y")


def _format_csv_datetime(dt):
    if not dt:
        return ""
    return timezone.localtime(dt).strftime("%d-%b-%Y %I:%M %p")


class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.select_related(
        "employee", "employee__user", "employee__shift_template"
    ).prefetch_related(
        "employee__shift_template__history_revisions",
        Prefetch(
            "correction_requests",
            queryset=AttendanceCorrectionRequest.objects.order_by("-created_at"),
        ),
    ).all()
    serializer_class = AttendanceSerializer
    filterset_fields = ["employee", "date"]
    ordering_fields = ["date", "check_in", "check_out"]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "attendance_read"

    def get_queryset(self):
        qs = super().get_queryset()
        
        from django.db.models import Exists, OuterRef
        from leave_management.models import LeaveRequest, LeaveStatus
        leave_sq = LeaveRequest.objects.filter(
            employee=OuterRef('employee'),
            status=LeaveStatus.APPROVED,
            start_date__lte=OuterRef('date'),
            end_date__gte=OuterRef('date'),
        )
        qs = qs.annotate(has_approved_leave=Exists(leave_sq))
        
        user = self.request.user
        if not user.is_authenticated:
            return qs.none()
            
        org_id = organization_id_from_request(self.request)
        profile = getattr(user, "employee_profile", None)
        
        if user.is_superuser or user.role in (UserRole.ADMIN, UserRole.HR):
            return filter_by_employee_org(qs, org_id)
            
        if profile:
            if user.role == UserRole.MANAGER:
                from django.db.models import Q
                return filter_by_employee_org(qs, org_id).filter(
                    Q(employee=profile) | Q(employee__manager=profile)
                )
            return qs.filter(employee=profile)
            
        return qs.none()

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy", "review_correction"):
            return [permissions.IsAuthenticated(), IsManagerOrAbove()]
        return [permissions.IsAuthenticated()]

    def get_throttles(self):
        if self.action in ("check_in", "check_out"):
            self.throttle_scope = "attendance_punch"
        elif self.action in ("request_correction",):
            self.throttle_scope = "attendance_correction_request"
        elif self.action in ("review_correction",):
            self.throttle_scope = "attendance_correction_review"
        else:
            self.throttle_scope = "attendance_read"
        return super().get_throttles()

    def perform_update(self, serializer):
        instance = serializer.save()
        update_fields = []
        if not instance.check_in and (instance.check_in_face_verified or instance.check_in_photo):
            instance.check_in_face_verified = False
            instance.check_in_photo = ""
            update_fields.extend(["check_in_face_verified", "check_in_photo"])
        if not instance.check_out and (instance.check_out_face_verified or instance.check_out_photo):
            instance.check_out_face_verified = False
            instance.check_out_photo = ""
            update_fields.extend(["check_out_face_verified", "check_out_photo"])
        if update_fields:
            instance.save(update_fields=update_fields)

    def _build_monthly_used_map(self, items):
        if not items:
            return {}
        emp_ids = {obj.employee_id for obj in items}
        dates = [obj.date for obj in items]
        min_month = min(dates).replace(day=1)
        max_d = max(dates)
        if max_d.month == 12:
            max_next = date(max_d.year + 1, 1, 1)
        else:
            max_next = date(max_d.year, max_d.month + 1, 1)
        rows = AttendanceCorrectionRequest.objects.filter(
            attendance__employee_id__in=emp_ids,
            attendance__date__gte=min_month,
            attendance__date__lt=max_next,
            status__in=[AttendanceCorrectionStatus.PENDING, AttendanceCorrectionStatus.APPROVED],
        ).values_list("attendance__employee_id", "attendance__date")
        used_map = {}
        for eid, att_date in rows:
            key = (eid, att_date.replace(day=1))
            used_map[key] = used_map.get(key, 0) + 1
        return used_map

    def _build_leaves_map(self, items):
        if not items:
            return {}
        emp_ids = {obj.employee_id for obj in items}
        dates = [obj.date for obj in items]
        min_date = min(dates)
        max_date = max(dates)
        from leave_management.models import LeaveRequest, LeaveStatus
        from leave_management.leave_rules import resolve_leave_rule
        leaves = LeaveRequest.objects.filter(
            employee_id__in=emp_ids,
            status__in=[LeaveStatus.APPROVED, LeaveStatus.PENDING],
            start_date__lte=max_date,
            end_date__gte=min_date,
        ).select_related("employee")

        leaves_map = {}
        sorted_leaves = sorted(leaves, key=lambda l: 1 if l.status == LeaveStatus.APPROVED else 0)
        for req in sorted_leaves:
            rule = resolve_leave_rule(req.employee, req.leave_type)
            name = rule.name if rule else req.leave_type.replace("_", " ").title()
            cur = max(req.start_date, min_date)
            lim = min(req.end_date, max_date)
            while cur <= lim:
                leaves_map[(req.employee_id, cur)] = {
                    "status": req.status,
                    "leave_type": req.leave_type,
                    "name": name,
                    "half_day": getattr(req, "half_day", "none"),
                }
                cur += timedelta(days=1)
        return leaves_map

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        items = list(page) if page is not None else list(queryset)
        ctx = self.get_serializer_context()
        ctx["monthly_used_map"] = self._build_monthly_used_map(items)
        ctx["leaves_map"] = self._build_leaves_map(items)
        serializer = self.get_serializer(items, many=True, context=ctx)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)

    @action(detail=False, methods=["post"])
    def check_in(self, request):
        profile = getattr(request.user, "employee_profile", None)
        if not profile:
            return Response({"error": "No employee profile linked."}, status=status.HTTP_400_BAD_REQUEST)
        apply_auto_clock_out(
            Attendance.objects.filter(
                employee=profile,
                check_in__isnull=False,
                check_out__isnull=True,
            ).select_related("employee", "employee__shift_template")
        )
        ser = CheckInSerializer(data=request.data, context={"employee": profile, "request": request})
        ser.is_valid(raise_exception=True)
        att = ser.save()
        return Response(AttendanceSerializer(att).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=["post"])
    def check_out(self, request):
        profile = getattr(request.user, "employee_profile", None)
        if not profile:
            return Response({"error": "No employee profile linked."}, status=status.HTTP_400_BAD_REQUEST)
        ser = CheckOutSerializer(data=request.data, context={"employee": profile, "request": request})
        ser.is_valid(raise_exception=True)
        att = ser.save()
        return Response(AttendanceSerializer(att).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=["get"], url_path="face-status")
    def face_status(self, request):
        profile = getattr(request.user, "employee_profile", None)
        if not profile:
            return Response(
                {"require_face_clock_in": False, "face_enrolled": False, "face_enrolled_at": None},
                status=status.HTTP_200_OK,
            )
        from .rule_settings import resolve_shift_rule
        settings = resolve_shift_rule(profile)
        return Response(
            {
                "require_face_clock_in": bool(settings.require_face_clock_in),
                "face_enrolled": bool(profile.face_descriptor),
                "face_enrolled_at": profile.face_enrolled_at,
                "face_descriptor": profile.face_descriptor,
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="enroll-face")
    def enroll_face(self, request):
        profile = getattr(request.user, "employee_profile", None)
        if not profile:
            return Response({"error": "No employee profile linked."}, status=status.HTTP_400_BAD_REQUEST)
        user = request.user
        if profile.face_descriptor and not (user.is_superuser or user.role in (UserRole.ADMIN, UserRole.HR)):
            return Response(
                {"detail": "Face is already enrolled. Contact HR or Admin to reset it."},
                status=status.HTTP_403_FORBIDDEN,
            )
        from .face_verification import validate_face_descriptor
        descriptor = validate_face_descriptor(request.data.get("face_descriptor"))
        profile.face_descriptor = descriptor
        profile.face_enrolled_at = timezone.now()
        profile.save(update_fields=["face_descriptor", "face_enrolled_at"])
        return Response(
            {
                "face_enrolled": True,
                "face_enrolled_at": profile.face_enrolled_at,
                "face_descriptor": profile.face_descriptor,
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="reset-face")
    def reset_face(self, request):
        user = request.user
        if not (user.is_superuser or user.role in (UserRole.ADMIN, UserRole.HR)):
            return Response(
                {"detail": "Only HR or Admin can reset enrolled faces."},
                status=status.HTTP_403_FORBIDDEN,
            )
        employee_id = request.data.get("employee_id")
        if employee_id:
            employee_qs = Employee.objects.all()
            if not user.is_superuser:
                employee_qs = filter_employees_by_org(
                    employee_qs,
                    organization_id_from_request(request),
                )
            emp = employee_qs.filter(pk=employee_id).first()
            if not emp:
                return Response({"error": "Employee not found."}, status=status.HTTP_404_NOT_FOUND)
        else:
            emp = getattr(user, "employee_profile", None)
            if not emp:
                return Response({"error": "No employee profile linked."}, status=status.HTTP_400_BAD_REQUEST)
        emp.face_descriptor = None
        emp.face_enrolled_at = None
        emp.save(update_fields=["face_descriptor", "face_enrolled_at"])
        return Response({"face_enrolled": False, "face_enrolled_at": None}, status=status.HTTP_200_OK)

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated, IsManagerOrAbove])
    def heatmap(self, request):
        today = date.today()
        year = int(request.query_params.get("year", today.year))
        month = int(request.query_params.get("month", today.month))
        _, last_day = monthrange(year, month)
        start = date(year, month, 1)
        end = date(year, month, last_day)

        # Build employee list from Employee table (not Attendance rows),
        # so each employee appears exactly once.
        user = request.user
        org_id = organization_id_from_request(request)
        emp_qs = Employee.objects.select_related("user", "shift_template", "manager", "manager__user").prefetch_related("shift_template__history_revisions")
        profile = getattr(user, "employee_profile", None)
        
        if user.is_superuser or user.role in (UserRole.ADMIN, UserRole.HR):
            emp_qs = filter_employees_by_org(emp_qs, org_id)
        elif profile:
            if user.role == UserRole.MANAGER:
                from django.db.models import Q
                emp_qs = filter_employees_by_org(emp_qs, org_id).filter(
                    Q(id=profile.id) | Q(manager=profile)
                )
            else:
                emp_qs = emp_qs.filter(pk=profile.pk)
        else:
            emp_qs = emp_qs.none()
            
        search_query = request.query_params.get("search")
        if not search_query:
            emp_qs = emp_qs.filter(user__is_active=True, is_attendance_tracked=True).exclude(user__role=UserRole.ADMIN).exclude(user__is_superuser=True)

        employees = list(emp_qs)
        employee_ids = [e.id for e in employees]

        att_qs = (
            Attendance.objects.filter(
                employee_id__in=employee_ids,
                date__gte=start,
                date__lte=end,
            )
            .select_related("employee", "employee__shift_template")
            .prefetch_related("employee__shift_template__history_revisions", "correction_requests")
        )
        apply_auto_clock_out(att_qs, as_of_date=end)
        att_map: dict[int, dict[int, Attendance]] = {}
        for att in att_qs:
            att_map.setdefault(att.employee_id, {})[att.date.day] = att

        leave_qs = LeaveRequest.objects.filter(
            employee_id__in=employee_ids,
            status=LeaveStatus.APPROVED,
            start_date__lte=end,
            end_date__gte=start,
        ).values("employee_id", "start_date", "end_date", "leave_type", "half_day")

        leave_map: dict[int, dict[int, dict]] = {}
        for row in leave_qs:
            eid = row["employee_id"]
            cur = max(row["start_date"], start)
            lim = min(row["end_date"], end)
            while cur <= lim:
                leave_map.setdefault(eid, {})[cur.day] = {
                    "type": row["leave_type"],
                    "half_day": row["half_day"],
                }
                cur += timedelta(days=1)

        from leave_management.models import Holiday
        holidays_qs = Holiday.objects.filter(
            organization_id=org_id,
            date__gte=start,
            date__lte=end,
            is_optional=False,
            is_active=True
        ).prefetch_related('applicable_shifts')
        
        # Map date to a list of holidays
        from collections import defaultdict
        holidays_by_date = defaultdict(list)
        for h in holidays_qs:
            shifts = [s.id for s in h.applicable_shifts.all()]
            holidays_by_date[h.date].append(shifts)

        rows = []
        for e in employees:
            eid = e.id
            name = f"{e.user.first_name} {e.user.last_name}".strip() or e.user.email
            profile_image = e.profile_image
            profile_image_url = None
            if profile_image:
                try:
                    profile_image_url = profile_image.url
                except Exception:
                    profile_image_url = None
            day_status = {}
            for d in range(1, last_day + 1):
                day_date = date(year, month, d)
                leave_data = leave_map.get(eid, {}).get(d)
                leave_type = leave_data["type"] if leave_data else None
                leave_half_day = leave_data["half_day"] if leave_data else None
                att = att_map.get(eid, {}).get(d)
                is_holiday = False
                if day_date in holidays_by_date:
                    for shifts in holidays_by_date[day_date]:
                        if not shifts or (e.shift_template_id and e.shift_template_id in shifts):
                            is_holiday = True
                            break
                status_key, status_code = day_status_for_employee(
                    e, day_date, att, leave_type, leave_half_day, is_holiday
                )
                day_status[str(d)] = status_key
                day_status[f"{d}_code"] = status_code
                if att:
                    from django.utils import timezone
                    if att.check_in:
                        day_status[f"{d}_in"] = timezone.localtime(att.check_in).strftime("%I:%M %p").lower()
                    if att.check_out:
                        day_status[f"{d}_out"] = timezone.localtime(att.check_out).strftime("%I:%M %p").lower()
            rows.append(
                {
                    "employee_id": eid,
                    "employee_code": e.employee_code,
                    "name": name,
                    "department": e.department or "",
                    "designation": e.designation or "",
                    "profile_image": profile_image_url,
                    "days": day_status,
                }
            )

        rows.sort(key=lambda r: (r["department"], r["name"]))
        payload = {
            "year": year,
            "month": month,
            "days_in_month": last_day,
            "rows": rows,
            "legend": {
                "present": "#22c55e",
                "absent": "#ef4444",
                "leave": "#3b82f6",
                "wfh": "#86efac",
                "anomaly": "#f59e0b",
                "weekend": "#64748b",
                "no_record": "#e2e8f0",
            },
        }
        return Response(payload)

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated, IsManagerOrAbove])
    def daily_logs(self, request):
        today = date.today()
        date_str = request.query_params.get("date")
        if date_str:
            try:
                log_date = date.fromisoformat(date_str)
            except ValueError:
                return Response({"error": "Invalid date."}, status=status.HTTP_400_BAD_REQUEST)
        else:
            log_date = today

        search = (request.query_params.get("search") or "").strip().lower()
        department = (request.query_params.get("department") or "").strip()
        status_filter = (request.query_params.get("status") or "").strip().lower()
        manager_id = request.query_params.get("manager_id")
        sort_by = (request.query_params.get("sort_by") or "name").strip().lower()
        page = max(int(request.query_params.get("page") or 1), 1)
        page_size = min(max(int(request.query_params.get("page_size") or 10), 1), 100)

        org_id = organization_id_from_request(request)
        emp_qs = Employee.objects.select_related("user", "shift_template", "manager", "manager__user")
        
        user = request.user
        profile = getattr(user, "employee_profile", None)
        if user.is_superuser or user.role in (UserRole.ADMIN, UserRole.HR):
            emp_qs = filter_employees_by_org(emp_qs, org_id)
        elif profile and user.role == UserRole.MANAGER:
            from django.db.models import Q
            emp_qs = filter_employees_by_org(emp_qs, org_id).filter(
                Q(id=profile.id) | Q(manager=profile)
            )
        else:
            emp_qs = emp_qs.none()
            
        if department:
            emp_qs = emp_qs.filter(department__iexact=department)
        if manager_id:
            emp_qs = emp_qs.filter(manager_id=manager_id)

        if not search:
            emp_qs = emp_qs.filter(user__is_active=True, is_attendance_tracked=True).exclude(user__role=UserRole.ADMIN).exclude(user__is_superuser=True)

        employees = list(emp_qs.order_by("employee_code"))
        employee_ids = [e.id for e in employees]

        att_by_emp = {
            a.employee_id: a
            for a in Attendance.objects.filter(
                employee_id__in=employee_ids,
                date=log_date,
            )
            .select_related("employee", "employee__shift_template")
            .prefetch_related("correction_requests")
        }
        apply_auto_clock_out(att_by_emp.values(), as_of_date=log_date)

        leave_by_emp = {}
        for row in LeaveRequest.objects.filter(
            employee_id__in=employee_ids,
            status=LeaveStatus.APPROVED,
            start_date__lte=log_date,
            end_date__gte=log_date,
        ).values("employee_id", "leave_type", "half_day"):
            leave_by_emp[row["employee_id"]] = {
                "type": row["leave_type"],
                "half_day": row["half_day"]
            }

        from leave_management.models import Holiday
        log_date_holidays = Holiday.objects.filter(
            organization_id=org_id,
            date=log_date,
            is_optional=False,
            is_active=True
        ).prefetch_related('applicable_shifts')
        
        log_date_shifts = []
        for h in log_date_holidays:
            log_date_shifts.append([s.id for s in h.applicable_shifts.all()])

        departments = sorted({e.department for e in employees if e.department})

        result_rows = []
        summary = {"present": 0, "absent": 0, "upcoming": 0, "leave": 0, "anomaly": 0, "wfh": 0, "weekend": 0, "holiday": 0, "holiday_worked": 0}

        for e in employees:
            name = f"{e.user.first_name} {e.user.last_name}".strip() or e.user.email
            if search:
                hay = f"{e.employee_code} {name} {e.department} {e.designation}".lower()
                if search not in hay:
                    continue

            is_holiday = False
            for shifts in log_date_shifts:
                if not shifts or (e.shift_template_id and e.shift_template_id in shifts):
                    is_holiday = True
                    break

            att = att_by_emp.get(e.id)
            leave_data = leave_by_emp.get(e.id)
            leave_type = leave_data["type"] if leave_data else None
            leave_half_day = leave_data["half_day"] if leave_data else None
            status_key, status_code = day_status_for_employee(
                e, log_date, att, leave_type, leave_half_day, is_holiday=is_holiday
            )

            if status_filter and status_filter != "all":
                if status_filter != status_key:
                    continue

            if status_key in summary:
                summary[status_key] += 1
            elif status_key == "no_record":
                summary["absent"] += 1
            elif status_key == "anomaly_approved":
                summary["present"] += 1

            manager = e.manager
            manager_name = ""
            if manager:
                manager_name = manager.user.get_full_name() or manager.user.email

            profile_image_url = None
            if e.profile_image:
                try:
                    profile_image_url = e.profile_image.url
                except Exception:
                    profile_image_url = None

            anomaly = attendance_anomaly(att, has_approved_leave=(leave_data is not None)) if att else "none"
            settings = resolve_shift_rule(e, on_date=log_date)
            shift_start_time = settings.shift_start.strftime("%H:%M") if settings.shift_start else "09:00"
            shift_end_time = settings.shift_end.strftime("%H:%M") if settings.shift_end else "18:00"

            result_rows.append(
                {
                    "employee_id": e.id,
                    "employee_code": e.employee_code,
                    "employee_name": name,
                    "department": e.department or "",
                    "designation": e.designation or "",
                    "manager_name": manager_name,
                    "profile_image": profile_image_url,
                    "attendance_id": att.id if att else None,
                    "status": status_key,
                    "status_code": status_code,
                    "check_in": att.check_in if att else None,
                    "check_out": att.check_out if att else None,
                    "check_in_photo": att.check_in_photo if (att and att.check_in) else "",
                    "check_out_photo": att.check_out_photo if (att and att.check_out) else "",
                    "check_in_face_verified": bool(att.check_in_face_verified) if att else False,
                    "check_out_face_verified": bool(att.check_out_face_verified) if att else False,
                    "anomaly": anomaly,
                    "notes": att.notes if att else "",
                    "shift_start_time": shift_start_time,
                    "shift_end_time": shift_end_time,
                }
            )

        if sort_by == "id":
            result_rows.sort(key=lambda r: r["employee_code"] or "")
        elif sort_by == "status":
            result_rows.sort(key=lambda r: (r["status_code"], r["employee_name"]))
        else:
            result_rows.sort(key=lambda r: r["employee_name"].lower())

        total = len(result_rows)
        start_idx = (page - 1) * page_size
        page_rows = result_rows[start_idx : start_idx + page_size]

        for row in page_rows:
            if row["check_in"]:
                row["check_in"] = timezone.localtime(row["check_in"]).isoformat()
            if row["check_out"]:
                row["check_out"] = timezone.localtime(row["check_out"]).isoformat()

        return Response(
            {
                "date": log_date.isoformat(),
                "page": page,
                "page_size": page_size,
                "total": total,
                "total_pages": max((total + page_size - 1) // page_size, 1),
                "summary": summary,
                "departments": departments,
                "rows": page_rows,
            }
        )

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated, IsManagerOrAbove])
    def export(self, request):
        res = self.heatmap(request)
        if not hasattr(res, "data") or "year" not in res.data:
            return res
            
        data = res.data
        year = data["year"]
        month = data["month"]
        days_in_month = data["days_in_month"]
        
        import openpyxl
        from openpyxl.styles import PatternFill, Font, Alignment
        
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Attendance"
        
        headers = ["Employee Code", "Employee Name", "Department", "Designation"]
        for d in range(1, days_in_month + 1):
            headers.append(str(d))
        ws.append(headers)
        
        COLOR_MAP = {
            "P": "10B981", # emerald-500
            "A": "F43F5E", # rose-500
            "L": "3B82F6", # blue-500
            "WFH": "84CC16", # lime-500
            "AN": "F59E0B", # amber-500
            "H": "D946EF", # fuchsia-500
            "HW": "C026D3", # fuchsia-600
            "WO": "CBD5E1", # slate-300
            "LOP": "F97316", # orange-500
            "HD": "14B8A6", # teal-500
            "NA": "F1F5F9", # slate-100
        }
        
        for row_idx, row in enumerate(data["rows"], start=2):
            ws.cell(row=row_idx, column=1, value=row["employee_code"] or "")
            ws.cell(row=row_idx, column=2, value=row["name"] or "")
            ws.cell(row=row_idx, column=3, value=row["department"] or "")
            ws.cell(row=row_idx, column=4, value=row["designation"] or "")
            
            for d in range(1, days_in_month + 1):
                col = d + 4
                code = row["days"].get(f"{d}_code", "")
                in_time = row["days"].get(f"{d}_in")
                out_time = row["days"].get(f"{d}_out")
                
                cell_value = code
                if in_time or out_time:
                    cell_value += f"\n{in_time or '--'} - {out_time or '--'}"
                
                cell = ws.cell(row=row_idx, column=col, value=cell_value)
                cell.alignment = Alignment(wrap_text=True, horizontal="center", vertical="center")
                
                if code in COLOR_MAP:
                    bg_color = COLOR_MAP[code]
                    cell.fill = PatternFill(start_color=bg_color, end_color=bg_color, fill_type="solid")
                    
                    if code in ("WO", "NA"):
                        cell.font = Font(color="334155", bold=True) # slate-700
                    else:
                        cell.font = Font(color="FFFFFF", bold=True) # white
        
        # Adjust column widths
        for col in range(1, 5):
            ws.column_dimensions[openpyxl.utils.get_column_letter(col)].width = 20
        for d in range(1, days_in_month + 1):
            ws.column_dimensions[openpyxl.utils.get_column_letter(d + 4)].width = 12
            
        buffer = io.BytesIO()
        wb.save(buffer)
        
        response = HttpResponse(buffer.getvalue(), content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        response["Content-Disposition"] = f'attachment; filename="attendance_{year}_{month:02d}.xlsx"'
        return response

    @action(detail=True, methods=["post"])
    def request_correction(self, request, pk=None):
        attendance = self.get_object()
        profile = getattr(request.user, "employee_profile", None)
        if not profile or profile.id != attendance.employee_id:
            return Response({"error": "You can only request correction for your own attendance."}, status=status.HTTP_403_FORBIDDEN)
        ser = AttendanceCorrectionCreateSerializer(data=request.data, context={"attendance": attendance, "requested_by": request.user})
        ser.is_valid(raise_exception=True)
        correction = ser.save()

        emp_name = f"{request.user.first_name} {request.user.last_name}".strip() or request.user.email
        email_html = f"""
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <h2 style="color: #2563eb;">New Attendance Correction Request</h2>
            <p><strong>{emp_name}</strong> requested {correction.request_type.replace('_', ' ')} for {attendance.date.strftime('%d-%m-%Y')}.</p>
            <p style="margin-top: 20px;">Please log in to the Worksphere dashboard to review and approve/reject this request.</p>
        </div>
        """
        
        target_roles = (UserRole.ADMIN,) if request.user.role in [UserRole.HR, UserRole.MANAGER] else (UserRole.ADMIN, UserRole.HR)
        notify_roles(
            title="Attendance correction request",
            message=f"{emp_name} requested {correction.request_type.replace('_', ' ')} for {attendance.date.strftime('%d-%m-%Y')}.",
            type_value="attendance_correction",
            roles=target_roles,
            organization_id=attendance.employee.organization_id,
            send_email=True,
            email_html=email_html,
        )
        
        manager = attendance.employee.manager
        if manager and manager.user:
            notify_user(
                user=manager.user,
                title="Attendance correction request",
                message=f"{emp_name} requested {correction.request_type.replace('_', ' ')} for {attendance.date.strftime('%d-%m-%Y')}.",
                type_value="attendance_correction"
            )
            send_html_email_async(
                to_email=manager.user.email,
                subject="New attendance correction request",
                html=email_html
            )
        
        return Response(AttendanceCorrectionRequestSerializer(correction).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated, IsManagerOrAbove])
    def correction_requests(self, request):
        qs = AttendanceCorrectionRequest.objects.select_related(
            "attendance",
            "attendance__employee",
            "attendance__employee__user",
            "attendance__employee__manager",
            "attendance__employee__manager__user",
            "reviewed_by",
        ).all()
        org_id = organization_id_from_request(request)
        qs = filter_by_employee_org(qs, org_id, employee_prefix="attendance__employee")
        
        user = request.user
        profile = getattr(user, "employee_profile", None)
        if profile and user.role == UserRole.MANAGER and not user.is_superuser:
            # Manager only sees their own requests and direct reports
            from django.db.models import Q
            qs = qs.filter(Q(attendance__employee=profile) | Q(attendance__employee__manager=profile))

        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(
            AttendanceCorrectionRequestSerializer(qs, many=True, context={"request": request}).data
        )

    @action(detail=False, methods=["post"], permission_classes=[permissions.IsAuthenticated, IsManagerOrAbove])
    def review_correction(self, request):
        correction_id = request.data.get("correction_id")
        correction_qs = AttendanceCorrectionRequest.objects.select_related(
            "attendance", "attendance__employee", "attendance__employee__user"
        )
        org_id = organization_id_from_request(request)
        correction_qs = filter_by_employee_org(correction_qs, org_id, employee_prefix="attendance__employee")
        
        user = request.user
        profile = getattr(user, "employee_profile", None)
        if profile and user.role == UserRole.MANAGER and not user.is_superuser:
            from django.db.models import Q
            correction_qs = correction_qs.filter(Q(attendance__employee=profile) | Q(attendance__employee__manager=profile))

        correction = correction_qs.filter(pk=correction_id).first()
        if not correction:
            return Response({"error": "Correction request not found."}, status=status.HTTP_404_NOT_FOUND)
        if correction.status != AttendanceCorrectionStatus.PENDING:
            return Response({"error": "Correction request already processed."}, status=status.HTTP_400_BAD_REQUEST)

        ser = AttendanceCorrectionReviewSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        decision = ser.validated_data["status"]
        note = ser.validated_data.get("review_note", "")
        if decision == AttendanceCorrectionStatus.APPROVED:
            if ser.validated_data.get("requested_check_in") is not None:
                correction.requested_check_in = ser.validated_data["requested_check_in"]
            if ser.validated_data.get("requested_check_out") is not None:
                correction.requested_check_out = ser.validated_data["requested_check_out"]
        correction.status = decision
        correction.review_note = note
        correction.reviewed_by = request.user
        correction.reviewed_at = timezone.now()
        correction.save(update_fields=["status", "review_note", "reviewed_by", "reviewed_at", "updated_at", "requested_check_in", "requested_check_out"])

        attendance = correction.attendance
        if decision == AttendanceCorrectionStatus.APPROVED:
            if correction.request_type == AttendanceCorrectionType.MARK_PRESENT and not attendance.check_out:
                attendance.check_out = correction.requested_check_out or timezone.now()
                attendance.save(update_fields=["check_out", "updated_at"])
            elif correction.request_type == AttendanceCorrectionType.MARK_EXACT_TIME:
                if correction.requested_check_in:
                    attendance.check_in = correction.requested_check_in
                if correction.requested_check_out:
                    attendance.check_out = correction.requested_check_out
                attendance.save(update_fields=["check_in", "check_out", "updated_at"])
            elif correction.request_type == AttendanceCorrectionType.MARK_LEAVE:
                leave_start = correction.leave_start_date or attendance.date
                leave_end = correction.leave_end_date or attendance.date
                leave_type = correction.leave_type or LeaveType.CASUAL
                LeaveRequest.objects.update_or_create(
                    employee=attendance.employee,
                    start_date=leave_start,
                    end_date=leave_end,
                    leave_type=leave_type,
                    defaults={
                        "reason": correction.reason or "Approved via attendance correction.",
                        "status": LeaveStatus.APPROVED,
                        "reviewed_by": request.user,
                        "reviewed_at": timezone.now(),
                        "review_note": "Approved via attendance correction flow.",
                    },
                )

        if decision == AttendanceCorrectionStatus.APPROVED and attendance.check_out:
            from .punch_hooks import post_process_attendance_checkout
            post_process_attendance_checkout(attendance)

        employee_user = attendance.employee.user
        notify_user(
            user=employee_user,
            title=f"Attendance correction {decision}",
            message=f"Your attendance correction for {attendance.date.strftime('%d-%m-%Y')} was {decision}.",
            type_value="attendance_correction_review",
        )
        send_html_email_async(
            to_email=employee_user.email,
            subject=f"Attendance correction {decision.title()} - Worksphere",
            html=f"""
            <div style="font-family: Arial, sans-serif; line-height:1.6;">
              <p>Dear {(employee_user.first_name or employee_user.email)},</p>
              <p>Your attendance correction request has been <b>{decision}</b>.</p>
              <p><b>Date:</b> {attendance.date.strftime('%d-%m-%Y')}<br/>
              <b>Review note:</b> {note or "-"}</p>
              <p>Regards,<br/>Worksphere Team</p>
            </div>
            """,
        )
        return Response(AttendanceCorrectionRequestSerializer(correction).data, status=status.HTTP_200_OK)
