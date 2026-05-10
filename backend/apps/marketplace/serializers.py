from decimal import Decimal

from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from .models import (
    AffiliateCommission,
    AffiliatePayment,
    AffiliateWithdrawal,
    Order,
    Product,
)


class ProductSerializer(serializers.ModelSerializer):
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "course", "title", "description", "price",
            "promotional_price", "effective_price", "product_type",
            "is_active", "image", "sort_order", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class OrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = [
            "id", "user", "items", "total", "discount", "final_total",
            "coupon", "payment", "status", "billing_address",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "user", "status", "created_at", "updated_at"]


class CreateOrderSerializer(serializers.Serializer):
    items = serializers.ListField(child=serializers.DictField())
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    billing_address = serializers.JSONField(default=dict)
    payment_method = serializers.ChoiceField(choices=["stripe", "paypal", "mercadopago"])
    success_url = serializers.URLField(required=False, allow_blank=True)
    cancel_url = serializers.URLField(required=False, allow_blank=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError(_("A encomenda deve ter pelo menos um item."))
        return value


class AffiliateCommissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AffiliateCommission
        fields = [
            "id", "affiliate", "referred_user", "order", "course",
            "commission_value", "commission_rate", "status",
            "paid_at", "created_at",
        ]
        read_only_fields = ["id", "affiliate", "created_at"]


class AffiliateWithdrawalSerializer(serializers.ModelSerializer):
    class Meta:
        model = AffiliateWithdrawal
        fields = [
            "id", "affiliate", "amount", "payment_method",
            "payment_details", "status", "approved_by",
            "processed_at", "created_at",
        ]
        read_only_fields = ["id", "affiliate", "status", "approved_by", "processed_at", "created_at"]


class AffiliateDashboardSerializer(serializers.Serializer):
    total_earnings = serializers.DecimalField(max_digits=12, decimal_places=2)
    pending_commissions = serializers.DecimalField(max_digits=12, decimal_places=2)
    approved_commissions = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_withdrawn = serializers.DecimalField(max_digits=12, decimal_places=2)
    available_balance = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_referrals = serializers.IntegerField()
    recent_commissions = AffiliateCommissionSerializer(many=True, read_only=True)


class CheckoutSerializer(serializers.Serializer):
    course_id = serializers.IntegerField()
    upsell_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)
    order_bump_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    payment_method = serializers.ChoiceField(choices=["stripe", "paypal", "mercadopago"])
    billing_address = serializers.JSONField(default=dict)
    success_url = serializers.URLField(required=False, allow_blank=True)
    cancel_url = serializers.URLField(required=False, allow_blank=True)

    def validate_course_id(self, value):
        from apps.courses.models import Course
        try:
            Course.objects.get(id=value, is_published=True)
        except Course.DoesNotExist:
            raise serializers.ValidationError(_("Curso não encontrado ou não disponível."))
        return value
