from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.utils import timezone

from employees.org_scope import user_organization_id

from .models import AppNotification, CompanyAnnouncement, InviteToken, PasswordResetToken, User, UserRole


def _user_organization(user):
    ep = getattr(user, "employee_profile", None)
    if ep and ep.organization:
        return ep.organization
    return getattr(user, "organization", None)


def _organization_allowed_pages(org):
    if org and org.plan in ("enterprise", "trial") and org.allowed_pages is not None:
        return org.allowed_pages
    return None


def user_trial_expired(user) -> bool:
    if not user or getattr(user, "is_superuser", False):
        return False
    org = _user_organization(user)
    return bool(org and getattr(org, "is_trial_expired", False))


def _user_payload(user):
    ep = getattr(user, "employee_profile", None)
    profile_img = None
    if ep and ep.profile_image:
        profile_img = ep.profile_image.url
    org = _user_organization(user)
    backdate_limit = org.expense_backdate_limit_days if org else None

    return {
        "id": user.id,
        "email": user.email,
        "contact_email": user.contact_email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": user.role,
        "is_superuser": user.is_superuser,
        "employee_id": ep.id if ep else None,
        "organization_id": user_organization_id(user),
        "organization_plan": org.plan if org else None,
        "trial_ends_at": org.trial_ends_at.isoformat() if (org and org.trial_ends_at) else None,
        "allowed_pages": _organization_allowed_pages(org),
        "profile_image": profile_img,
        "expense_backdate_limit_days": backdate_limit,
        "onboarding_pending": user.onboarding_pending,
    }


class UserSerializer(serializers.ModelSerializer):
    employee_id = serializers.SerializerMethodField()
    organization_id = serializers.SerializerMethodField()
    organization_plan = serializers.SerializerMethodField()
    trial_ends_at = serializers.SerializerMethodField()
    allowed_pages = serializers.SerializerMethodField()
    is_superuser = serializers.BooleanField(read_only=True)
    profile_image = serializers.SerializerMethodField()
    expense_backdate_limit_days = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "contact_email",
            "first_name",
            "last_name",
            "role",
            "is_active",
            "is_superuser",
            "date_joined",
            "employee_id",
            "organization_id",
            "organization_plan",
            "trial_ends_at",
            "allowed_pages",
            "profile_image",
            "expense_backdate_limit_days",
            "onboarding_pending",
        )
        read_only_fields = (
            "id",
            "date_joined",
            "employee_id",
            "organization_id",
            "organization_plan",
            "trial_ends_at",
            "allowed_pages",
            "is_superuser",
        )

    def get_employee_id(self, user):
        ep = getattr(user, "employee_profile", None)
        return ep.id if ep else None

    def get_organization_id(self, user):
        return user_organization_id(user)

    def get_organization_plan(self, user):
        org = _user_organization(user)
        return org.plan if org else None

    def get_trial_ends_at(self, user):
        org = _user_organization(user)
        return org.trial_ends_at.isoformat() if (org and org.trial_ends_at) else None

    def get_allowed_pages(self, user):
        org = _user_organization(user)
        return _organization_allowed_pages(org)

    def get_profile_image(self, user):
        ep = getattr(user, "employee_profile", None)
        if ep and ep.profile_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(ep.profile_image.url)
            return ep.profile_image.url
        return None
        
    def get_expense_backdate_limit_days(self, obj):
        ep = getattr(obj, "employee_profile", None)
        if ep and ep.organization:
            return ep.organization.expense_backdate_limit_days
        if getattr(obj, 'organization', None):
            return obj.organization.expense_backdate_limit_days
        return None


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("id", "email", "password", "first_name", "last_name", "role")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.exceptions import InvalidToken

class CustomTokenRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        try:
            from rest_framework_simplejwt.tokens import RefreshToken
            refresh = RefreshToken(attrs["refresh"])
            user_id = refresh.get("user_id")
            if user_id is not None:
                user = User.objects.select_related(
                    "organization", "employee_profile__organization"
                ).filter(pk=user_id).first()
                if user and user_trial_expired(user):
                    raise InvalidToken(
                        "Your 3-day free trial has expired. Please contact GlobalWorkSphere to upgrade your plan."
                    )
            return super().validate(attrs)
        except User.DoesNotExist:
            raise InvalidToken("User no longer exists")

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["email"] = user.email
        token["name"] = f"{user.first_name} {user.last_name}".strip() or user.email
        return token

    def validate(self, attrs):
        email = (attrs.get("email") or "").strip()
        password = attrs.get("password") or ""
        user = User.objects.filter(email__iexact=email).first()

        if not user:
            raise serializers.ValidationError({"error": "No account found with this email address."})
        if not user.has_usable_password():
            raise serializers.ValidationError(
                {"error": "Please activate your account from the invite email before signing in."}
            )
        if not user.is_active:
            raise serializers.ValidationError(
                {"error": "This account is inactive. Please contact your administrator."}
            )
        if hasattr(user, 'organization') and user.organization and not user.organization.is_active:
            raise serializers.ValidationError(
                {"error": "Your organization's account has been deactivated. Please contact platform support."}
            )
        if user_trial_expired(user):
            raise serializers.ValidationError(
                {"error": "Your 3-day free trial has expired. Please contact GlobalWorkSphere to upgrade your plan."}
            )
        if not user.check_password(password):
            raise serializers.ValidationError(
                {
                    "error": "Incorrect password. Please try again or use Forgot password to reset it.",
                    "password": ["Incorrect password."],
                }
            )

        if user.role == UserRole.ADMIN:
            from employees.models import Employee
            org_id = getattr(user, "organization_id", None)
            if org_id and not hasattr(user, 'employee_profile'):
                Employee.objects.create(
                    user=user,
                    organization_id=org_id,
                    employee_code=f"ADMIN-{user.id}"
                )

        data = super().validate(attrs)
        data["user"] = _user_payload(self.user)
        return data


class InviteAcceptSerializer(serializers.Serializer):
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_token(self, value):
        invite = InviteToken.objects.filter(token=value).select_related("user").first()
        if not invite:
            raise serializers.ValidationError("Invalid invite token.")
        if not invite.is_valid:
            raise serializers.ValidationError("Invite token is expired or already used.")
        self._invite = invite
        return value

    def save(self):
        invite = self._invite
        user = invite.user
        user.set_password(self.validated_data["password"])
        user.is_active = True
        
        update_fields = ["password", "is_active"]
        if user.role == UserRole.ADMIN:
            user.onboarding_pending = False
            update_fields.append("onboarding_pending")
            
        user.save(update_fields=update_fields)
        invite.used_at = timezone.now()
        invite.save(update_fields=["used_at"])
        InviteToken.objects.filter(user=user, used_at__isnull=True).exclude(pk=invite.pk).delete()
        return user


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_token(self, value):
        reset = PasswordResetToken.objects.filter(token=value).select_related("user").first()
        if not reset:
            raise serializers.ValidationError("Invalid or expired reset link.")
        if not reset.is_valid:
            raise serializers.ValidationError("Invalid or expired reset link.")
        user = reset.user
        if not user.is_active or user.onboarding_pending or not user.has_usable_password():
            raise serializers.ValidationError("This account cannot be reset. Contact your administrator.")
        self._reset = reset
        return value

    def save(self):
        reset = self._reset
        user = reset.user
        user.set_password(self.validated_data["password"])
        user.save(update_fields=["password"])
        reset.used_at = timezone.now()
        reset.save(update_fields=["used_at"])
        PasswordResetToken.objects.filter(user=user, used_at__isnull=True).exclude(pk=reset.pk).delete()
        return user


class InviteResendSerializer(serializers.Serializer):
    employee_id = serializers.IntegerField(required=False)
    email = serializers.EmailField(required=False)

    def validate(self, attrs):
        if not attrs.get("employee_id") and not attrs.get("email"):
            raise serializers.ValidationError({"error": "Provide employee_id or email."})
        return attrs


class AppNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppNotification
        fields = ("id", "title", "message", "type", "is_read", "created_at")


class CompanyAnnouncementSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    created_by_id = serializers.IntegerField(source="created_by.id", read_only=True)
    target_employee_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        write_only=True,
    )
    target_employee_names = serializers.SerializerMethodField()
    delivery = serializers.DictField(read_only=True, required=False)

    class Meta:
        model = CompanyAnnouncement
        fields = (
            "id",
            "title",
            "message",
            "is_active",
            "priority",
            "target_audience",
            "target_value",
            "target_employee_ids",
            "target_employee_names",
            "send_email",
            "send_sms",
            "publish_on",
            "published_at",
            "updated_at",
            "created_by_name",
            "created_by_id",
            "delivery",
        )
        read_only_fields = (
            "id",
            "published_at",
            "updated_at",
            "created_by_name",
            "created_by_id",
            "target_employee_names",
            "delivery",
        )

    def validate(self, attrs):
        target_audience = attrs.get("target_audience")
        target_value = attrs.get("target_value")
        target_employee_ids = attrs.get("target_employee_ids")
        instance = getattr(self, "instance", None)

        if target_audience is None and instance is not None:
            target_audience = instance.target_audience
        if target_value is None and instance is not None:
            target_value = instance.target_value
        if target_employee_ids is None and instance is not None:
            target_employee_ids = None

        if target_audience in (
            CompanyAnnouncement.TargetAudience.DEPARTMENT,
            CompanyAnnouncement.TargetAudience.ROLE,
        ) and not (target_value or "").strip():
            raise serializers.ValidationError(
                {"target_value": "Target value is required for department or role announcements."}
            )
        if target_audience == CompanyAnnouncement.TargetAudience.ROLE and target_value:
            allowed_roles = {choice[0] for choice in UserRole.choices}
            if target_value not in allowed_roles:
                raise serializers.ValidationError(
                    {"target_value": f"Role must be one of: {', '.join(sorted(allowed_roles))}."}
                )
        if target_audience == CompanyAnnouncement.TargetAudience.EMPLOYEES:
            ids = target_employee_ids
            if ids is None and instance is not None:
                ids = list(instance.target_employees.values_list("id", flat=True))
            if not ids:
                raise serializers.ValidationError(
                    {"target_employee_ids": "Select at least one employee."}
                )
            attrs["target_value"] = ""
        elif target_audience == CompanyAnnouncement.TargetAudience.ALL:
            attrs["target_value"] = ""
        elif target_value is not None:
            attrs["target_value"] = target_value.strip()

        return attrs

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["target_employee_ids"] = list(instance.target_employees.values_list("id", flat=True))
        return data

    def get_target_employee_names(self, obj):
        return [
            f"{e.user.first_name} {e.user.last_name}".strip() or e.user.email
            for e in obj.target_employees.select_related("user")[:50]
        ]

    def get_created_by_name(self, obj):
        if not obj.created_by:
            return "System"
        name = f"{obj.created_by.first_name} {obj.created_by.last_name}".strip()
        return name or obj.created_by.email

from .models import ActionLog

class ActionLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActionLog
        fields = '__all__'

    def to_representation(self, instance):
        ret = super().to_representation(instance)
        payload = ret.get('payload') or {}
        if isinstance(payload, dict):
            # Backwards compatibility for old logs missing the 'employee' key
            if 'correction_id' in payload and 'employee' not in payload:
                try:
                    from attendance.models import AttendanceCorrectionRequest
                    corr = AttendanceCorrectionRequest.objects.select_related('attendance__employee__user').get(id=payload['correction_id'])
                    emp_user = corr.attendance.employee.user
                    payload['employee'] = f"{emp_user.first_name} {emp_user.last_name}".strip() or emp_user.email
                    ret['payload'] = payload
                except Exception:
                    pass
        return ret
