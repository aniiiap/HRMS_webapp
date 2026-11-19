"""Shared per-day attendance status codes for logs and heatmap."""

from datetime import date

from django.utils import timezone

from employees.week_schedule import is_weekend_day
from leave_management.leave_rules import normalize_leave_type_code, resolve_leave_rule

from .utils import attendance_anomaly


def day_status_for_employee(
    employee,
    day_date: date,
    attendance=None,
    leave_type_code: str | None = None,
    leave_half_day: str | None = None,
    is_holiday: bool = False,
) -> tuple[str, str]:
    """
    Return (status_key, status_code).
    Keys: present, absent, leave, wfh, weekend, holiday, anomaly, no_record, lop, half_day
    Codes: P, A, L, WFH, WO, H, AN, NA, LOP, HD
    """
    today = timezone.localdate()
    is_half_day_leave = leave_half_day in ("first_half", "second_half")

    # If the employee has an approved leave, leave status takes precedence:
    if leave_type_code:
        code = normalize_leave_type_code(leave_type_code)

        sandwich_weekends = False
        sandwich_holidays = False
        rule = resolve_leave_rule(employee, code)
        if rule:
            sandwich_weekends = rule.count_weekends
            sandwich_holidays = rule.count_holidays

        if is_holiday and not sandwich_holidays:
            return "holiday", "H"

        if is_weekend_day(employee, day_date) and not sandwich_weekends:
            return "weekend", "WO"

        if is_half_day_leave:
            return "half_day", "HD"
        if code == "work_from_home":
            return "wfh", "WFH"
        if code == "loss_of_pay":
            return "lop", "LOP"
        return "leave", "L"

    # If the employee actually punched in:
    if attendance and attendance.check_in:
        # Check if it was a holiday or weekend to mark differently
        if is_holiday:
            return "holiday_worked", "HW"
        if is_weekend_day(employee, day_date):
            return "present", "P"

        anomaly = attendance_anomaly(attendance, has_approved_leave=False)
        if anomaly == "in_progress":
            return "in_progress", "IP"
        if anomaly == "anomaly_approved":
            return "anomaly_approved", "P"
        if anomaly != "none" or not attendance.check_out:
            return "anomaly", "AN"
        return "present", "P"

    if is_holiday:
        return "holiday", "H"

    if is_weekend_day(employee, day_date):
        return "weekend", "WO"

    if day_date > today:
        return "no_record", "NA"

    if day_date == today:
        from .rule_settings import resolve_shift_rule, shift_start_datetime
        from datetime import timedelta

        settings = resolve_shift_rule(employee, on_date=day_date)
        if settings and settings.shift_start:
            start_dt = shift_start_datetime(day_date, settings)
            if start_dt:
                grace = timedelta(minutes=getattr(settings, 'grace_minutes', 0) or 0)
                if timezone.localtime().replace(second=0, microsecond=0) <= (start_dt + grace):
                    return "upcoming", "UP"

    return "absent", "A"
