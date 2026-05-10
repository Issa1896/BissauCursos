from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Certificate, CertificateTemplate

User = get_user_model()


def create_admin(email="admin@test.com", **kwargs):
    return User.objects.create_user(
        email=email, password="testpass123",
        full_name="Admin Teste", is_staff=True, **kwargs,
    )


def create_student(email="student@test.com", **kwargs):
    return User.objects.create_user(
        email=email, password="testpass123",
        full_name="Estudante Teste", is_student=True, **kwargs,
    )


def create_template(**kwargs):
    defaults = {
        "name": "Template Padrão",
        "primary_color": "#006b3e",
        "secondary_color": "#fcd116",
        "is_default": True,
        "is_active": True,
    }
    defaults.update(kwargs)
    return CertificateTemplate.objects.create(**defaults)


def create_certificate(student=None, **kwargs):
    if student is None:
        student = create_student("certstudent@test.com")
    defaults = {
        "student": student,
        "student_name": student.full_name,
        "course_name": "Curso de Kriol",
        "course_hours": 40,
        "issue_date": "2026-01-15",
        "completion_date": "2026-05-08",
    }
    defaults.update(kwargs)
    cert = Certificate.objects.create(**defaults)
    return cert


class CertificateModelTest(TestCase):
    def setUp(self):
        self.student = create_student()
        self.certificate = create_certificate(student=self.student)

    def test_create_certificate(self):
        self.assertEqual(len(self.certificate.certificate_code), 12)
        self.assertIn(self.certificate.student_name, str(self.certificate))

    def test_code_unique(self):
        with self.assertRaises(Exception):
            Certificate.objects.create(
                certificate_code=self.certificate.certificate_code,
                student=self.student,
                student_name="Outro",
                course_name="Outro Curso",
                issue_date="2026-01-01",
                completion_date="2026-05-01",
            )

    def test_revoke(self):
        self.certificate.revoke(reason="Fraude")
        self.assertTrue(self.certificate.is_revoked)
        self.assertIsNotNone(self.certificate.revoked_at)

    def test_record_view(self):
        self.certificate.record_view()
        self.assertEqual(self.certificate.viewed_count, 1)


class CertificateAPITest(APITestCase):
    def setUp(self):
        self.student = create_student()
        self.template = create_template()
        self.certificate = create_certificate(student=self.student)

    def test_list_certificates_authenticated(self):
        self.client.force_authenticate(user=self.student)
        response = self.client.get(reverse("certificate-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_list_certificates_unauthenticated(self):
        response = self.client.get(reverse("certificate-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_verify_certificate_valid(self):
        response = self.client.post(
            reverse("certificate-verify-list"),
            {"code": self.certificate.certificate_code},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["is_valid"])

    def test_verify_certificate_invalid(self):
        response = self.client.post(
            reverse("certificate-verify-list"),
            {"code": "INVALIDCODE123"},
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertFalse(response.data["is_valid"])

    def test_verify_certificate_revoked(self):
        self.certificate.revoke(reason="Teste")
        response = self.client.post(
            reverse("certificate-verify-list"),
            {"code": self.certificate.certificate_code},
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data["is_valid"])
        self.assertTrue(response.data["is_revoked"])
