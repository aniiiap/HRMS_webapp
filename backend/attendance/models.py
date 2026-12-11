from decimal import Decimal

from django.db import models
from django.conf import settings

from employees.models import Employee


class Attendance(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="attendances")
    date = models.DateField()
    check_in = models.DateTimeField(null=True, blank=True)
    check_out = models.DateTimeField(null=True, blank=True)
    check_in_face_verified = models.BooleanField(default=False)
    check_out_face_verified = models.BooleanField(default=False)
    check_in_photo = models.URLField(max_length=1000, blank=True, default="")
    check_out_photo = models.URLField(max_length=1000, blank=True, default="")
    overtime_hours = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal("0.00"))
    notes = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-date", "-check_in"]
        constraints = [
            models.UniqueConstraint(fields=["employee", "date"], name="unique_attendance_per_day"),
        ]

    def __str__(self):
        return f"{self.employee.employee_code} {self.date}"


class AttendanceCorrectionStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"


class AttendanceCorrectionType(models.TextChoices):
    MARK_PRESENT = "mark_present", "Mark present"
    MARK_EXACT_TIME = "mark_exact_time", "Mark exact time"
    MARK_LEAVE = "mark_leave", "Mark leave"
    MANUAL_REVIEW = "manual_review", "Manual review"


class AttendanceCorrectionRequest(models.Model):
    attendance = models.ForeignKey(Attendance, on_delete=models.CASCADE, related_name="correction_requests")
    requested_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="attendance_corrections")
    requested_check_in = models.DateTimeField(null=True, blank=True)
    requested_check_out = models.DateTimeField(null=True, blank=True)
    leave_start_date = models.DateField(null=True, blank=True)
    leave_end_date = models.DateField(null=True, blank=True)
    leave_type = models.CharField(max_length=20, blank=True, default="")
    request_type = models.CharField(
        max_length=20,
        choices=AttendanceCorrectionType.choices,
        default=AttendanceCorrectionType.MARK_PRESENT,
    )
    reason = models.CharField(max_length=500, blank=True)
    status = models.CharField(max_length=20, choices=AttendanceCorrectionStatus.choices, default=AttendanceCorrectionStatus.PENDING)
    review_note = models.CharField(max_length=500, blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="attendance_correction_reviews",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.attendance_id} correction ({self.status})"


class BiometricDevice(models.Model):
    """Physical biometric attendance terminal (e.g. Realtime T-60, Bio-Park D01) registered to an organization."""

    organization = models.ForeignKey(
        "employees.Organization",
        on_delete=models.CASCADE,
        related_name="biometric_devices",
    )
    name = models.CharField(max_length=120)
    serial_number = models.CharField(max_length=100, unique=True, db_index=True)
    device_model = models.CharField(max_length=80, blank=True, default="Realtime T-60")
    location_name = models.CharField(max_length=120, blank=True, default="")
    allowed_ip_addresses = models.TextField(
        blank=True,
        default="",
        help_text="Comma-separated public IP addresses or CIDR ranges allowed to send punches.",
    )
    is_active = models.BooleanField(default=True)
    last_seen_at = models.DateTimeField(null=True, blank=True)
    last_ip = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name", "id"]

    def __str__(self):
        return f"{self.name} ({self.serial_number})"


class BiometricPunchLog(models.Model):
    """Deduplicated raw punch log received from hardware biometric terminals via ADMS / iClock."""

    STATUS_PROCESSED = "processed"
    STATUS_UNMATCHED = "unmatched"
    STATUS_IGNORED = "ignored"
    STATUS_CHOICES = [
        (STATUS_PROCESSED, "Processed"),
        (STATUS_UNMATCHED, "Unmatched PIN"),
        (STATUS_IGNORED, "Ignored"),
    ]

    device = models.ForeignKey(
        BiometricDevice,
        on_delete=models.CASCADE,
        related_name="punch_logs",
    )
    organization = models.ForeignKey(
        "employees.Organization",
        on_delete=models.CASCADE,
        related_name="biometric_punch_logs",
    )
    employee = models.ForeignKey(
        "employees.Employee",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="biometric_punch_logs",
    )
    pin = models.CharField(max_length=32, db_index=True)
    punched_at = models.DateTimeField(db_index=True)
    punch_state = models.CharField(max_length=16, blank=True, default="")
    verify_mode = models.CharField(max_length=16, blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PROCESSED)
    raw_line = models.CharField(max_length=500, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-punched_at", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["device", "pin", "punched_at"],
                name="uniq_biometric_punch_per_device",
            ),
        ]

    def __str__(self):
        return f"{self.device.serial_number} PIN={self.pin} @ {self.punched_at}"
