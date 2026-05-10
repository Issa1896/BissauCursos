from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Coupon, Payment, Subscription, Transaction


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = [
        "id", "user", "amount", "currency", "payment_method",
        "status", "payment_type", "paid_at", "created_at",
    ]
    list_filter = ["status", "payment_method", "payment_type", "currency", "created_at"]
    search_fields = ["user__email", "user__full_name", "payment_id"]
    readonly_fields = ["payment_id", "gateway_response", "created_at", "updated_at"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    fieldsets = (
        (None, {"fields": ("user", "amount", "currency", "status")}),
        (_("Método de Pagamento"), {"fields": ("payment_method", "payment_type", "payment_id")}),
        (_("Relacionamentos"), {"fields": ("course", "enrollment", "subscription", "coupon")}),
        (_("Comissão"), {"fields": ("affiliate_commission",)}),
        (_("Detalhes"), {"fields": ("gateway_response", "metadata", "receipt_url", "refund_reason")}),
        (_("Datas"), {"fields": ("paid_at", "created_at", "updated_at")}),
    )

    actions = ["mark_as_refunded"]

    def mark_as_refunded(self, request, queryset):
        updated = queryset.update(status="refunded")
        self.message_user(request, _(f"{updated} pagamento(s) marcado(s) como reembolsado(s)."))
    mark_as_refunded.short_description = _("Marcar como reembolsado")


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = [
        "id", "user", "plan_type", "status", "payment_method",
        "current_period_start", "current_period_end", "next_billing_date",
    ]
    list_filter = ["status", "plan_type", "payment_method", "created_at"]
    search_fields = ["user__email", "user__full_name", "gateway_subscription_id"]
    readonly_fields = ["created_at", "updated_at"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    fieldsets = (
        (None, {"fields": ("user", "plan_type", "status", "payment_method")}),
        (_("Gateway"), {"fields": ("gateway_subscription_id",)}),
        (_("Períodos"), {"fields": ("current_period_start", "current_period_end", "trial_end", "next_billing_date")}),
        (_("Curso"), {"fields": ("course",)}),
        (_("Datas"), {"fields": ("cancelled_at", "created_at", "updated_at")}),
    )

    actions = ["cancel_subscriptions"]

    def cancel_subscriptions(self, request, queryset):
        from django.utils import timezone
        now = timezone.now()
        updated = queryset.update(status="cancelled", cancelled_at=now)
        self.message_user(request, _(f"{updated} assinatura(s) cancelada(s)."))
    cancel_subscriptions.short_description = _("Cancelar assinaturas")


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = [
        "code", "discount_type", "discount_value", "used_count",
        "max_uses", "is_active", "is_expired", "valid_from", "valid_until",
    ]
    list_filter = ["discount_type", "is_active", "is_expired", "created_at"]
    search_fields = ["code", "description"]
    readonly_fields = ["used_count", "created_at", "updated_at"]
    filter_horizontal = ["applicable_courses"]
    date_hierarchy = "valid_from"
    ordering = ["-created_at"]

    fieldsets = (
        (None, {"fields": ("code", "description", "discount_type", "discount_value")}),
        (_("Limites"), {"fields": ("max_uses", "max_uses_per_user", "used_count", "min_order_value")}),
        (_("Validade"), {"fields": ("valid_from", "valid_until", "is_active", "is_expired")}),
        (_("Cursos"), {"fields": ("applicable_courses",)}),
        (_("Auditoria"), {"fields": ("created_by", "created_at", "updated_at")}),
    )


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = [
        "id", "user", "transaction_type", "amount",
        "balance_before", "balance_after", "created_at",
    ]
    list_filter = ["transaction_type", "created_at"]
    search_fields = ["user__email", "user__full_name", "description"]
    readonly_fields = ["created_at"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]
