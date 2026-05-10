from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from .models import Coupon, Payment, Subscription, Transaction

User = get_user_model()


class PaymentModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="teste@bissaucursos.com", full_name="Teste", password="Teste@123"
        )

    def test_create_payment(self):
        payment = Payment.objects.create(
            user=self.user,
            amount=Decimal("99.90"),
            currency="BRL",
            payment_method="stripe",
            payment_id="pi_test_123",
        )
        self.assertEqual(payment.status, Payment.Status.PENDING)
        self.assertEqual(str(payment), f"{self.user.full_name} — 99.90 BRL [Pendente]")

    def test_mark_completed(self):
        payment = Payment.objects.create(
            user=self.user, amount=Decimal("50.00"), payment_method="stripe", payment_id="pi_test_456"
        )
        payment.mark_completed()
        self.assertEqual(payment.status, Payment.Status.COMPLETED)
        self.assertIsNotNone(payment.paid_at)

    def test_mark_failed(self):
        payment = Payment.objects.create(
            user=self.user, amount=Decimal("50.00"), payment_method="paypal", payment_id="pay_test_789"
        )
        payment.mark_failed("Saldo insuficiente")
        self.assertEqual(payment.status, Payment.Status.FAILED)
        self.assertEqual(payment.gateway_response.get("failure_reason"), "Saldo insuficiente")


class CouponModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="admin@bissaucursos.com", full_name="Admin", password="Admin@123"
        )

    def test_coupon_percentage(self):
        coupon = Coupon.objects.create(
            code="PROMO10",
            discount_type=Coupon.DiscountType.PERCENTAGE,
            discount_value=Decimal("10.00"),
            valid_from=timezone.now() - timezone.timedelta(days=1),
            valid_until=timezone.now() + timezone.timedelta(days=30),
            created_by=self.user,
        )
        self.assertTrue(coupon.is_valid())
        final = coupon.apply_discount(Decimal("100.00"))
        self.assertEqual(final, Decimal("90.00"))

    def test_coupon_fixed(self):
        coupon = Coupon.objects.create(
            code="DESCONTO20",
            discount_type=Coupon.DiscountType.FIXED,
            discount_value=Decimal("20.00"),
            valid_from=timezone.now() - timezone.timedelta(days=1),
            valid_until=timezone.now() + timezone.timedelta(days=30),
            created_by=self.user,
        )
        final = coupon.apply_discount(Decimal("50.00"))
        self.assertEqual(final, Decimal("30.00"))


class SubscriptionModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="sub@bissaucursos.com", full_name="Sub", password="Teste@123"
        )

    def test_cancel_subscription(self):
        sub = Subscription.objects.create(
            user=self.user,
            plan_type=Subscription.PlanType.MONTHLY,
            gateway_subscription_id="sub_123",
            current_period_start=timezone.now(),
            current_period_end=timezone.now() + timezone.timedelta(days=30),
            payment_method="stripe",
        )
        sub.cancel()
        self.assertEqual(sub.status, Subscription.Status.CANCELLED)
        self.assertIsNotNone(sub.cancelled_at)


class PaymentAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="api@bissaucursos.com", full_name="API User", password="Teste@123"
        )
        self.client.force_authenticate(user=self.user)

    def test_payment_methods(self):
        response = self.client.get("/api/v1/payments/methods/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_intent_requires_auth(self):
        self.client.force_authenticate(user=None)
        response = self.client.post("/api/v1/payments/create-intent/", {"amount": "100.00", "payment_method": "stripe"})
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
