from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User, UserRole
from attendance.biometric_views import (
    BiometricDeviceSerializer,
    is_device_ip_allowed,
    resolve_client_ip,
)
from attendance.models import Attendance, BiometricDevice
from employees.models import Employee, OfficeLocationSettings


class AttendancePunchFlowTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="emp1@example.com",
            password="StrongPass123!",
            role=UserRole.EMPLOYEE,
            first_name="Emp",
            last_name="One",
        )
        self.employee = Employee.objects.create(
            user=self.user,
            employee_code="EMP001",
            location_restriction_enabled=False,
        )
        self.client.force_authenticate(user=self.user)

    def test_checkin_then_checkout_success(self):
        check_in_res = self.client.post("/api/attendance/check_in/", {"notes": "start"}, format="json")
        self.assertEqual(check_in_res.status_code, status.HTTP_200_OK)

        check_out_res = self.client.post("/api/attendance/check_out/", {"notes": "end"}, format="json")
        self.assertEqual(check_out_res.status_code, status.HTTP_200_OK)

        row = Attendance.objects.get(employee=self.employee)
        self.assertIsNotNone(row.check_in)
        self.assertIsNotNone(row.check_out)


class AttendanceGeofenceTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="emp2@example.com",
            password="StrongPass123!",
            role=UserRole.EMPLOYEE,
        )
        self.employee = Employee.objects.create(
            user=self.user,
            employee_code="EMP002",
            location_restriction_enabled=True,
        )
        OfficeLocationSettings.objects.update_or_create(
            pk=1,
            defaults={
                "name": "HQ",
                "latitude": 12.971600,
                "longitude": 77.594600,
                "radius_meters": 120,
                "geofencing_enabled": True,
            },
        )
        self.client.force_authenticate(user=self.user)

    def test_checkin_outside_radius_is_blocked(self):
        res = self.client.post(
            "/api/attendance/check_in/",
            {"latitude": 12.980000, "longitude": 77.620000},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("outside allowed office range", str(res.data).lower())


class BiometricSourceRestrictionTests(TestCase):
    def test_device_accepts_only_configured_source_network(self):
        device = BiometricDevice(allowed_ip_addresses="203.0.113.10,198.51.100.0/24")
        self.assertTrue(is_device_ip_allowed(device, "203.0.113.10"))
        self.assertTrue(is_device_ip_allowed(device, "198.51.100.24"))
        self.assertFalse(is_device_ip_allowed(device, "192.0.2.50"))

    def test_new_device_requires_source_network(self):
        serializer = BiometricDeviceSerializer(
            data={"name": "Gate", "serial_number": "SN-001"}
        )
        self.assertFalse(serializer.is_valid())
        self.assertIn("allowed_ip_addresses", serializer.errors)

    def test_source_network_is_normalized(self):
        serializer = BiometricDeviceSerializer(
            data={
                "name": "Gate",
                "serial_number": "SN-002",
                "allowed_ip_addresses": "203.0.113.10, 198.51.100.8/24",
            }
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)
        self.assertEqual(
            serializer.validated_data["allowed_ip_addresses"],
            "203.0.113.10/32,198.51.100.0/24",
        )

    def test_resolve_client_ip_prefers_cf_connecting_ip_on_render(self):
        with self.settings(BIOMETRIC_TRUSTED_PROXY_IPS=()):
            import os
            prev = os.environ.get("RENDER")
            os.environ["RENDER"] = "true"
            try:
                resolved = resolve_client_ip(
                    "10.0.0.5",
                    x_forwarded_for="172.70.1.2",
                    cf_connecting_ip="203.0.113.10",
                )
            finally:
                if prev is None:
                    os.environ.pop("RENDER", None)
                else:
                    os.environ["RENDER"] = prev
        self.assertEqual(resolved, "203.0.113.10")

    def test_ws_db_helper_retries_once_on_closed_connection(self):
        from django.db import InterfaceError
        from attendance.biometric_ws import _run_db_safe

        calls = {"count": 0}

        def flaky():
            calls["count"] += 1
            if calls["count"] == 1:
                raise InterfaceError("connection already closed")
            return "ok"

        self.assertEqual(_run_db_safe(flaky), "ok")
        self.assertEqual(calls["count"], 2)
