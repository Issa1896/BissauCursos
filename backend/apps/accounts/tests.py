from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .validators import PasswordStrengthValidator, validate_birth_date, validate_phone

User = get_user_model()


class UserModelTests(TestCase):
    """Testes do modelo User."""

    def setUp(self):
        self.user_data = {
            "email": "teste@bissaucursos.com",
            "full_name": "Maria da Silva",
            "password": "Teste@123",
        }

    def test_create_user(self):
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.email, "teste@bissaucursos.com")
        self.assertTrue(user.check_password("Teste@123"))
        self.assertTrue(user.is_student)
        self.assertFalse(user.is_teacher)
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_create_user_without_email(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(email="", password="Teste@123")

    def test_create_superuser(self):
        admin = User.objects.create_superuser(
            email="admin@bissaucursos.com",
            password="Admin@123",
            full_name="Admin",
        )
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)
        self.assertTrue(admin.is_verified)
        self.assertTrue(admin.email_verified)

    def test_referral_code_auto_generated(self):
        user = User.objects.create_user(**self.user_data)
        self.assertIsNotNone(user.referral_code)
        self.assertEqual(len(user.referral_code), 12)

    def test_soft_delete(self):
        user = User.objects.create_user(**self.user_data)
        user.soft_delete()
        self.assertIsNotNone(user.deleted_at)
        self.assertFalse(user.is_active)
        self.assertTrue(user.is_deleted)

    def test_restore(self):
        user = User.objects.create_user(**self.user_data)
        user.soft_delete()
        user.restore()
        self.assertIsNone(user.deleted_at)
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_deleted)

    def test_add_xp(self):
        user = User.objects.create_user(**self.user_data)
        user.add_xp(150)
        self.assertEqual(user.xp_points, 150)
        self.assertEqual(user.level, 2)

    def test_age_property(self):
        user = User.objects.create_user(**self.user_data, date_of_birth=date(2000, 5, 15))
        expected_age = date.today().year - 2000
        self.assertEqual(user.age, expected_age)


class ValidatorTests(TestCase):
    """Testes dos validadores."""

    def test_password_strength_validator(self):
        validator = PasswordStrengthValidator()
        with self.assertRaises(Exception):
            validator.validate("fraca")
        with self.assertRaises(Exception):
            validator.validate("someminusculas1!")
        # Password válida
        validator.validate("Forte@2024Segura")

    def test_validate_phone(self):
        validate_phone("+245955555555")  # válido Guiné-Bissau
        with self.assertRaises(Exception):
            validate_phone("+351911111111")
        with self.assertRaises(Exception):
            validate_phone("12345")

    def test_validate_birth_date(self):
        validate_birth_date(date(2000, 1, 1))  # válido
        with self.assertRaises(Exception):
            validate_birth_date(date.today())  # < 5 anos
        with self.assertRaises(Exception):
            validate_birth_date(date(1900, 1, 1))  # > 120 anos


class APITests(TestCase):
    """Testes dos endpoints da API."""

    def setUp(self):
        self.client = APIClient()
        self.register_url = reverse("accounts:register")
        self.login_url = reverse("accounts:login")

    def test_register_user(self):
        data = {
            "email": "novo@bissaucursos.com",
            "full_name": "Novo Utilizador",
            "password": "Senha@Forte2024",
            "password_confirm": "Senha@Forte2024",
        }
        response = self.client.post(self.register_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_register_passwords_dont_match(self):
        data = {
            "email": "teste@bissaucursos.com",
            "full_name": "Teste",
            "password": "Senha@Forte2024",
            "password_confirm": "OutraSenha@123",
        }
        response = self.client.post(self.register_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        User.objects.create_user(
            email="login@bissaucursos.com",
            full_name="Login User",
            password="Senha@Forte2024",
        )
        data = {"email": "login@bissaucursos.com", "password": "Senha@Forte2024"}
        response = self.client.post(self.login_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_login_invalid_credentials(self):
        data = {"email": "naoexiste@test.com", "password": "Errada@123"}
        response = self.client.post(self.login_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_profile_requires_auth(self):
        url = reverse("accounts:profile")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_profile_access(self):
        user = User.objects.create_user(
            email="perfil@bissaucursos.com",
            full_name="Perfil User",
            password="Senha@Forte2024",
        )
        self.client.force_authenticate(user=user)
        url = reverse("accounts:profile")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], "perfil@bissaucursos.com")
