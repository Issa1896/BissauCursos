from django.conf import settings
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from .models import Coupon, Payment, Subscription, Transaction


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id", "user", "course", "enrollment", "amount", "currency",
            "payment_method", "payment_id", "status", "payment_type",
            "subscription", "coupon", "affiliate_commission",
            "metadata", "receipt_url", "refund_reason", "paid_at",
            "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "user", "payment_id", "gateway_response", "status",
            "paid_at", "created_at", "updated_at",
        ]


class PaymentIntentSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0.01)
    currency = serializers.CharField(default="BRL")
    payment_method = serializers.ChoiceField(choices=Payment.PaymentMethod.choices)
    course_id = serializers.IntegerField(required=False, allow_null=True)
    payment_type = serializers.ChoiceField(
        choices=Payment.PaymentType.choices, default=Payment.PaymentType.ONE_TIME
    )
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    success_url = serializers.URLField(required=False, allow_blank=True)
    cancel_url = serializers.URLField(required=False, allow_blank=True)
    metadata = serializers.JSONField(default=dict)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(_("O valor deve ser positivo."))
        return value


class SubscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subscription
        fields = [
            "id", "user", "course", "plan_type", "gateway_subscription_id",
            "status", "current_period_start", "current_period_end",
            "trial_end", "cancelled_at", "next_billing_date",
            "payment_method", "metadata", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "user", "gateway_subscription_id", "status",
            "created_at", "updated_at",
        ]


class SubscriptionCreateSerializer(serializers.Serializer):
    plan_type = serializers.ChoiceField(choices=Subscription.PlanType.choices)
    payment_method = serializers.ChoiceField(choices=Subscription.PaymentMethod.choices)
    payment_method_id = serializers.CharField(required=False, allow_blank=True)
    course_id = serializers.IntegerField(required=False, allow_null=True)
    metadata = serializers.JSONField(default=dict)


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            "id", "code", "description", "discount_type", "discount_value",
            "max_uses", "max_uses_per_user", "used_count", "is_active",
            "is_expired", "valid_from", "valid_until", "min_order_value",
            "applicable_courses", "created_by", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "used_count", "created_by", "created_at", "updated_at"]


class CouponValidateSerializer(serializers.Serializer):
    code = serializers.CharField(max_length=50)
    course_id = serializers.IntegerField(required=False, allow_null=True)
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)

    def validate_code(self, value):
        try:
            coupon = Coupon.objects.get(code__iexact=value)
        except Coupon.DoesNotExist:
            raise serializers.ValidationError(_("Cupão inválido."))
        if not coupon.is_valid():
            raise serializers.ValidationError(_("Cupão expirado ou inativo."))
        return value


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            "id", "user", "payment", "transaction_type", "amount",
            "balance_before", "balance_after", "description",
            "metadata", "created_at",
        ]
        read_only_fields = ["id", "user", "created_at"]


class WebhookSerializer(serializers.Serializer):
    gateway = serializers.ChoiceField(choices=["stripe", "paypal", "mercadopago"])
    payload = serializers.JSONField()
    headers = serializers.JSONField(default=dict, required=False)
    sig_header = serializers.CharField(required=False, allow_blank=True)
