from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import SiteSetting, AuditLog, BackupLog, SystemHealth
from .exceptions import ServiceException, PaymentException, CertificateException, PermissionDeniedException
from .permissions import IsAdmin, IsTeacher, IsStudent, IsOwner

User = get_user_model()


class SiteSettingModelTest(TestCase):
    def test_create_setting(self):
        setting = SiteSetting.objects.create(
            key="test_key",
            value={"enabled": True},
            description="Test setting",
        )
        self.assertEqual(str(setting), "test_key")
        self.assertTrue(setting.value["enabled"])

    def test_unique_key(self):
        SiteSetting.objects.create(key="unique_key", value={})
        with self.assertRaises(Exception):
            SiteSetting.objects.create(key="unique_key", value={})


class AuditLogModelTest(TestCase):
    def test_create_log(self):
        log = AuditLog.objects.create(
            action="TEST_ACTION",
            model_name="TestModel",
            object_id="1",
            changes={"field": "value"},
        )
        self.assertIn("TEST_ACTION", str(log))

    def test_log_ordering(self):
        log1 = AuditLog.objects.create(action="FIRST", model_name="Test")
        log2 = AuditLog.objects.create(action="SECOND", model_name="Test")
        logs = AuditLog.objects.all()
        self.assertEqual(logs.first(), log2)


class BackupLogModelTest(TestCase):
    def test_status_choices(self):
        log = BackupLog.objects.create(
            filename="test.sql", status="completed"
        )
        self.assertEqual(log.status, "completed")

    def test_invalid_status(self):
        with self.assertRaises(Exception):
            BackupLog.objects.create(filename="test.sql", status="invalid")


class SystemHealthModelTest(TestCase):
    def test_create_health_check(self):
        health = SystemHealth.objects.create(
            service_name="database", status="healthy", response_time=12.5
        )
        self.assertEqual(str(health), "database - healthy")


class ExceptionsTest(TestCase):
    def test_service_exception(self):
        exc = ServiceException("Something went wrong")
        self.assertEqual(exc.detail, "Something went wrong")
        self.assertEqual(exc.code, "service_error")

    def test_payment_exception(self):
        exc = PaymentException("Payment failed")
        self.assertEqual(exc.detail, "Payment failed")
        self.assertEqual(exc.code, "payment_error")

    def test_certificate_exception(self):
        exc = CertificateException()
        self.assertEqual(exc.default_detail, "A certificate error occurred.")

    def test_permission_denied_exception(self):
        exc = PermissionDeniedException()
        self.assertEqual(exc.code, "permission_denied")


class PermissionsTest(TestCase):
    def test_is_admin_with_staff(self):
        user = User(is_staff=True, is_active=True)
        perm = IsAdmin()
        request = type("Request", (), {"user": user})()
        self.assertTrue(perm.has_permission(request, None))

    def test_is_admin_with_non_staff(self):
        user = User(is_staff=False, is_active=True)
        perm = IsAdmin()
        request = type("Request", (), {"user": user})()
        self.assertFalse(perm.has_permission(request, None))

    def test_is_teacher(self):
        user = User(is_active=True)
        user.is_teacher = True
        perm = IsTeacher()
        request = type("Request", (), {"user": user})()
        self.assertTrue(perm.has_permission(request, None))

    def test_is_student(self):
        user = User(is_active=True)
        user.is_student = True
        perm = IsStudent()
        request = type("Request", (), {"user": user})()
        self.assertTrue(perm.has_permission(request, None))

    def test_is_owner(self):
        user = User(is_active=True)
        obj = type("Obj", (), {"user": user})()
        perm = IsOwner()
        request = type("Request", (), {"user": user})()
        self.assertTrue(perm.has_object_permission(request, None, obj))
