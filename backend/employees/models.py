from django.conf import settings
from django.db import models
from django.utils import timezone


class OrganizationPlan(models.TextChoices):
    TRIAL = "trial", "Trial"
    STARTER = "starter", "Starter"
    GROWTH = "growth", "Growth"
    ENTERPRISE = "enterprise", "Enterprise"


class Organization(models.Model):
    """Tenant / company boundary for SaaS (payroll, HR workspace)."""

    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=80, unique=True)
    legal_name = models.CharField(max_length=255, blank=True)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=30, blank=True)
    is_active = models.BooleanField(default=True)
    plan = models.CharField(
        max_length=20,
        choices=OrganizationPlan.choices,
        default=OrganizationPlan.TRIAL,
    )
    trial_ends_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When a free trial expires. Null means no trial expiration.",
    )
    
    # Document Branding
    letterhead_background = models.ImageField(verbose_name="Letterhead Background", upload_to="organization_branding/", null=True, blank=True, help_text="Full page letterhead background image for generated documents")
    
    # Resignation settings
    resignation_notice_period_days = models.PositiveIntegerField(default=30, help_text="Minimum notice period days for resignation.")
    resignation_auto_msg_enabled = models.BooleanField(default=False, help_text="Enable automatic warning message on resignation.")
    resignation_auto_msg_text = models.TextField(blank=True, default="You have to submit all the assets before leaving the office. After submission all then only the resignation is accepted.", help_text="Warning message shown to user when applying for resignation.")

    max_employees = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text="Optional cap for subscription enforcement (future).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    # For letter templates
    signature_image = models.ImageField(upload_to="organization_signatures/", null=True, blank=True)
    seal_image = models.ImageField(upload_to="organization_seals/", null=True, blank=True)
    
    # For company logo (payslips, settings)
    company_logo = models.ImageField(upload_to="organization_logos/", null=True, blank=True)
    
    # Policy limit for backdating expense claims
    expense_backdate_limit_days = models.PositiveIntegerField(
        null=True, blank=True,
        help_text="Max days in the past an expense can be incurred. Leave blank for unlimited."
    )
    
    # Custom fields for employees
    custom_employee_fields = models.JSONField(default=list, blank=True, help_text="List of dicts: [{'name': 'UAN', 'required': True}]")
    profile_self_service_enabled = models.BooleanField(default=True)
    
    # Attendance settings
    attendance_anomaly_backdate_days = models.PositiveIntegerField(
        default=3, 
        help_text="Max days in the past an employee can request an attendance correction."
    )
    require_face_clock_in = models.BooleanField(
        default=False,
        help_text="Require live face verification on web clock-in and clock-out for all employees in this organization.",
    )
    biometric_integration_enabled = models.BooleanField(
        default=False,
        help_text="Enable hardware biometric device integration (ADMS / iClock) for this organization.",
    )
    auto_delete_old_audit_logs = models.BooleanField(
        default=False,
        help_text="When enabled, automatically deletes activity history logs older than the current month.",
    )
    allowed_pages = models.JSONField(
        null=True,
        blank=True,
        default=None,
        help_text="Custom list of enabled page keys for enterprise/custom plans. Null means all pages are enabled.",
    )
    
    class Meta:
        ordering = ["name"]

    @property
    def is_trial_expired(self) -> bool:
        return bool(
            self.plan == OrganizationPlan.TRIAL
            and self.trial_ends_at is not None
            and timezone.now() >= self.trial_ends_at
        )

    def __str__(self):
        return self.name


class Employee(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="employee_profile",
    )
    organization = models.ForeignKey(
        Organization,
        on_delete=models.PROTECT,
        related_name="employees",
        null=True,
        blank=True,
    )
    employee_code = models.CharField(max_length=32)
    department = models.CharField(max_length=120, blank=True)
    designation = models.CharField(max_length=120, blank=True)
    phone = models.CharField(max_length=32, blank=True)
    personal_email = models.EmailField(blank=True, null=True, help_text="Personal email for records, kept even after offboarding.")
    address = models.TextField(blank=True)
    date_of_joining = models.DateField(null=True, blank=True)
    date_of_birth = models.DateField(
        null=True,
        blank=True,
        help_text="Optional — used for birthday widgets and celebrations.",
    )
    shift_start_time = models.TimeField(
        null=True,
        blank=True,
        help_text="Scheduled shift start time for anomaly checks.",
    )
    shift_end_time = models.TimeField(
        null=True,
        blank=True,
        help_text="Scheduled shift end time for anomaly checks.",
    )
    grace_minutes = models.PositiveSmallIntegerField(
        default=0,
        help_text="Allowed late buffer (minutes) before marking late.",
    )
    early_checkout_grace_minutes = models.PositiveSmallIntegerField(
        default=10,
        help_text="Allowed early checkout buffer (minutes) before marking anomaly.",
    )
    shift_template = models.ForeignKey(
        "ShiftTemplate",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="employees",
    )
    location_restriction_enabled = models.BooleanField(
        default=True,
        help_text="If true, check-in/check-out allowed only near office location.",
    )
    office_latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    office_longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    location_radius_meters = models.PositiveIntegerField(
        default=200,
        help_text="Allowed radius around office location for attendance actions.",
    )
    manager = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="direct_reports",
    )
    profile_image = models.ImageField(upload_to="profiles/", blank=True, null=True)
    face_descriptor = models.JSONField(
        null=True,
        blank=True,
        help_text="128-d face embedding vector for face-verified attendance.",
    )
    face_enrolled_at = models.DateTimeField(null=True, blank=True)
    biometric_pin = models.CharField(
        max_length=32,
        blank=True,
        default="",
        db_index=True,
        help_text="User ID / PIN assigned to this employee on physical biometric terminals.",
    )
    blood_group = models.CharField(max_length=5, blank=True)
    emergency_contact = models.CharField(max_length=32, blank=True)
    custom_fields_data = models.JSONField(default=dict, blank=True, help_text="Key-value pairs matching custom_employee_fields in Organization")

    is_attendance_tracked = models.BooleanField(
        default=True,
        help_text="If False, employee is excluded from the daily attendance grid and missing days won't be flagged."
    )

    class Meta:
        ordering = ["employee_code"]
        constraints = [
            models.UniqueConstraint(
                fields=["organization", "employee_code"],
                name="uniq_employee_code_per_org",
            ),
            models.UniqueConstraint(
                fields=["organization", "biometric_pin"],
                condition=~models.Q(biometric_pin=""),
                name="uniq_biometric_pin_per_org",
            ),
        ]

    def __str__(self):
        return f"{self.employee_code} — {self.user.get_full_name() or self.user.email}"


class EmployeeDocument(models.Model):
    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="documents",
    )
    title = models.CharField(max_length=200)
    # Store the Cloudinary delivery URL directly (uploaded via SDK to avoid ACL issues)
    file = models.URLField(max_length=1000)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-uploaded_at"]

    def __str__(self):
        return self.title


class AttendanceDevice(models.TextChoices):
    MOBILE = "mobile", "Mobile"
    WEB = "web", "Web"
    BOTH = "both", "Both"


class ShiftTemplate(models.Model):
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="shift_templates",
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=80)
    description = models.TextField(blank=True)
    is_company_default = models.BooleanField(
        default=False,
        help_text="Default rule applied to new employees in this organization.",
    )
    start_time = models.TimeField()
    end_time = models.TimeField()
    grace_minutes = models.PositiveSmallIntegerField(default=0)
    early_checkout_grace_minutes = models.PositiveSmallIntegerField(default=10)
    is_night_shift = models.BooleanField(default=False)
    saturday_working = models.BooleanField(
        default=False,
        help_text="If true, Saturday is a working day (6-day week). If false, Saturday is weekly off.",
    )
    saturday_end_time = models.TimeField(
        null=True,
        blank=True,
        help_text="Optional early end time specifically for Saturdays (e.g., 14:00).",
    )
    sunday_working = models.BooleanField(
        default=False,
        help_text="If true, Sunday is a working day. Typical 5-day week has this false.",
    )
    enable_auto_deduction = models.BooleanField(default=False)
    manual_deduction_day = models.PositiveSmallIntegerField(
        default=31,
        help_text="Day of month (1–31) for manual attendance deduction runs.",
    )
    enable_anomaly_tracking = models.BooleanField(default=True)
    track_in_time = models.BooleanField(default=True)
    track_out_time = models.BooleanField(default=True)
    track_work_duration = models.BooleanField(default=True)
    full_day_minutes = models.PositiveSmallIntegerField(
        default=480,
        help_text="Minimum worked minutes for a full day when work-duration tracking is on.",
    )
    half_day_minutes = models.PositiveSmallIntegerField(
        default=240,
        help_text="Minimum worked minutes for a half day when work-duration tracking is on.",
    )
    track_max_break_duration = models.BooleanField(default=False)
    max_break_duration_minutes = models.PositiveSmallIntegerField(default=60)
    track_max_break_count = models.BooleanField(default=False)
    max_break_count = models.PositiveSmallIntegerField(default=2)
    enable_auto_clock_out = models.BooleanField(default=False)
    auto_clock_out_after_minutes = models.PositiveSmallIntegerField(
        default=0,
        help_text="Minutes after scheduled shift end to auto clock-out (div=0 means at shift end).",
    )
    attendance_device = models.CharField(
        max_length=10,
        choices=AttendanceDevice.choices,
        default=AttendanceDevice.BOTH,
    )
    enable_overtime = models.BooleanField(default=False)
    enable_24_hour_shift = models.BooleanField(
        default=False,
        help_text="Allow attendance punches across a full 24-hour window.",
    )
    enable_ip_restriction = models.BooleanField(default=False)
    allowed_ip_addresses = models.TextField(
        blank=True,
        help_text="Comma-separated IP addresses allowed for web attendance.",
    )
    enable_geofencing = models.BooleanField(
        default=True,
        help_text="Require employees on this rule to punch within office geofence.",
    )
    require_face_clock_in = models.BooleanField(
        default=False,
        help_text="Require live face verification on web clock-in and clock-out.",
    )
    enable_monthly_anomaly_limit = models.BooleanField(
        default=False,
        help_text="Limit how many times an employee can regularize anomalies in a month.",
    )
    max_monthly_anomaly_limit = models.PositiveSmallIntegerField(
        default=2,
        help_text="Max allowed anomaly regularizations per month.",
    )
    deduct_half_day_on_excess_anomaly = models.BooleanField(
        default=False,
        help_text="Automatically deduct half-day salary for anomalies exceeding the monthly limit or unregularized anomalies.",
    )
    is_active = models.BooleanField(default=True)
    effective_from = models.DateField(
        null=True,
        blank=True,
        help_text="Date from which the current shift parameters are effective.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["organization", "name"],
                name="uniq_shift_template_name_per_org",
            ),
        ]

    def __str__(self):
        return self.name


class ShiftTemplateHistory(models.Model):
    shift_template = models.ForeignKey(
        ShiftTemplate,
        on_delete=models.CASCADE,
        related_name="history_revisions",
    )
    start_time = models.TimeField()
    end_time = models.TimeField()
    grace_minutes = models.PositiveSmallIntegerField(default=0)
    early_checkout_grace_minutes = models.PositiveSmallIntegerField(default=10)
    is_night_shift = models.BooleanField(default=False)
    saturday_working = models.BooleanField(default=False)
    saturday_end_time = models.TimeField(null=True, blank=True)
    sunday_working = models.BooleanField(default=False)
    full_day_minutes = models.PositiveSmallIntegerField(default=480)
    half_day_minutes = models.PositiveSmallIntegerField(default=240)
    enable_monthly_anomaly_limit = models.BooleanField(default=False)
    max_monthly_anomaly_limit = models.PositiveSmallIntegerField(default=2)
    deduct_half_day_on_excess_anomaly = models.BooleanField(default=False)
    effective_from = models.DateField(
        null=True,
        blank=True,
        help_text="Start date for this timing revision (null means from the beginning of time).",
    )
    effective_to = models.DateField(
        null=True,
        blank=True,
        help_text="End date (inclusive) for this timing revision.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-effective_to", "-effective_from", "-id"]

    def __str__(self):
        return f"{self.shift_template.name} ({self.start_time}-{self.end_time}) until {self.effective_to}"


class ShiftTemplateAssignment(models.Model):
    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="shift_template_assignments",
    )
    shift_template = models.ForeignKey(
        ShiftTemplate,
        on_delete=models.CASCADE,
        related_name="employee_assignments",
    )
    is_primary = models.BooleanField(
        default=False,
        help_text="Primary rule used for attendance punches and schedule.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_primary", "created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["employee", "shift_template"],
                name="uniq_shift_template_per_employee",
            ),
        ]

    def __str__(self):
        return f"{self.employee.employee_code} → {self.shift_template.name}"


class OfficeLocationSettings(models.Model):
    organization = models.OneToOneField(
        Organization,
        on_delete=models.CASCADE,
        related_name="office_location",
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=120, blank=True, default="Main Office")
    address = models.CharField(max_length=255, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    radius_meters = models.PositiveIntegerField(default=200)
    geofencing_enabled = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Office location settings"
        verbose_name_plural = "Office location settings"

    def __str__(self):
        return self.name or "Office location"
class ResignationStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PENDING = "pending", "Pending"
    ACCEPTED = "accepted", "Accepted"
    REJECTED = "rejected", "Rejected"
    WITHDRAWN = "withdrawn", "Withdrawn"

class Resignation(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name="resignations")
    submitted_at = models.DateTimeField(auto_now_add=True)
    reason = models.TextField(help_text="Rich text reason or resignation letter.")
    intended_last_day = models.DateField(null=True, blank=True)
    
    status = models.CharField(max_length=20, choices=ResignationStatus.choices, default=ResignationStatus.PENDING)
    reviewed_by = models.ForeignKey(Employee, null=True, blank=True, on_delete=models.SET_NULL, related_name="reviewed_resignations")
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewer_notes = models.TextField(blank=True, help_text="Notes from HR/Manager on acceptance/rejection.")

    class Meta:
        ordering = ["-submitted_at"]

    def __str__(self):
        return f"{self.employee.employee_code} - {self.status}"

class IDCardTemplate(models.Model):
    organization = models.OneToOneField(Organization, on_delete=models.CASCADE, related_name="id_card_template")
    front_background_image = models.ImageField(upload_to="id_cards/front/", null=True, blank=True)
    back_background_image = models.ImageField(upload_to="id_cards/back/", null=True, blank=True)
    authorized_signature_image = models.ImageField(upload_to="id_cards/signatures/", null=True, blank=True)
    
    text_color = models.CharField(max_length=20, default="#000000")
    
    show_blood_group = models.BooleanField(default=True)
    show_emergency_contact = models.BooleanField(default=True)
    show_dob = models.BooleanField(default=False)
    show_address = models.BooleanField(default=False)
    
    terms_conditions = models.TextField(blank=True, default="This card is the property of the company. If found, please return to the company address.")
    
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"ID Card Template for {self.organization.name}"

