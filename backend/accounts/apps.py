from django.apps import AppConfig


class AccountsConfig(AppConfig):
    name = 'accounts'

    def ready(self):
        from rest_framework_simplejwt.authentication import JWTAuthentication
        from rest_framework_simplejwt.exceptions import AuthenticationFailed

        if getattr(JWTAuthentication.get_user, "_trial_expiry_wrapped", False):
            return

        orig_get_user = JWTAuthentication.get_user

        def _get_user_with_trial_check(self, validated_token):
            user = orig_get_user(self, validated_token)
            from .serializers import user_trial_expired

            if user_trial_expired(user):
                raise AuthenticationFailed(
                    "Your 3-day free trial has expired. Please contact GlobalWorkSphere to upgrade your plan.",
                    code="trial_expired",
                )
            return user

        _get_user_with_trial_check._trial_expiry_wrapped = True
        JWTAuthentication.get_user = _get_user_with_trial_check
