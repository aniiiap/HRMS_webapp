from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .biometric_views import BiometricDeviceViewSet
from .views import AttendanceViewSet

router = DefaultRouter()
router.register("attendance", AttendanceViewSet, basename="attendance")
router.register("biometric-devices", BiometricDeviceViewSet, basename="biometric-device")

urlpatterns = [path("", include(router.urls))]
