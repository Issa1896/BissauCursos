from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from .models import (
    AffiliateCommission,
    AffiliateWithdrawal,
    Order,
    Product,
)

User = get_user_model()


class ProductModelTests(TestCase):
    def setUp(self):
        from apps.courses.models import Course
        self.user = User.objects.create_user(
            email="prof@bissaucursos.com", full_name="Professor", password="Teste@123", is_teacher=True
        )
        self.course = Course.objects.create(
            title="Curso Teste", teacher=self.user, price_lifetime=Decimal("199.90")
        )

    def test_create_product(self):
        product = Product.objects.create(
            course=self.course,
            title="Curso Teste",
            price=Decimal("199.90"),
            product_type=Product.ProductType.MAIN,
        )
        self.assertEqual(str(product), "Curso Teste — 199.90")
        self.assertEqual(product.effective_price, Decimal("199.90"))

    def test_product_promotional_price(self):
        product = Product.objects.create(
            course=self.course,
            title="Upsell 1",
            price=Decimal("99.90"),
            promotional_price=Decimal("49.90"),
            product_type=Product.ProductType.UPSELL,
        )
        self.assertEqual(product.effective_price, Decimal("49.90"))


class OrderModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="comprador@bissaucursos.com", full_name="Comprador", password="Teste@123"
        )

    def test_create_order(self):
        order = Order.objects.create(
            user=self.user,
            items=[{"course_id": 1, "title": "Curso", "price": 99.90}],
            total=Decimal("99.90"),
            discount=Decimal("0"),
            final_total=Decimal("99.90"),
        )
        self.assertEqual(order.status, Order.Status.PENDING)
        self.assertEqual(str(order), f"Encomenda #{order.id} — Comprador — 99.90")


class AffiliateCommissionTests(TestCase):
    def setUp(self):
        self.affiliate = User.objects.create_user(
            email="afiliado@bissaucursos.com", full_name="Afiliado",
            password="Teste@123", is_affiliate=True,
        )
        self.student = User.objects.create_user(
            email="estudante@bissaucursos.com", full_name="Estudante", password="Teste@123"
        )
        self.order = Order.objects.create(
            user=self.student,
            items=[{"course_id": 1, "title": "Curso", "price": 99.90}],
            total=Decimal("99.90"),
            discount=Decimal("0"),
            final_total=Decimal("99.90"),
        )

    def test_create_commission(self):
        commission = AffiliateCommission.objects.create(
            affiliate=self.affiliate,
            referred_user=self.student,
            order=self.order,
            commission_value=Decimal("9.99"),
            commission_rate=Decimal("10.00"),
        )
        self.assertEqual(commission.status, AffiliateCommission.Status.PENDING)


class MarketplaceAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="api@bissaucursos.com", full_name="API User", password="Teste@123"
        )
        self.client.force_authenticate(user=self.user)

    def test_orders_requires_auth(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/api/v1/marketplace/orders/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_affiliate_dashboard_forbidden(self):
        response = self.client.get("/api/v1/marketplace/affiliate/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_affiliate_dashboard_ok(self):
        self.user.is_affiliate = True
        self.user.save()
        response = self.client.get("/api/v1/marketplace/affiliate/dashboard/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
