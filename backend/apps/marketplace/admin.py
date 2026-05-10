from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import (
    AffiliateCommission,
    AffiliatePayment,
    AffiliateWithdrawal,
    Order,
    Product,
)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        "title", "course", "price", "promotional_price",
        "product_type", "is_active", "sort_order",
    ]
    list_filter = ["product_type", "is_active", "created_at"]
    search_fields = ["title", "course__title"]
    list_editable = ["sort_order", "is_active"]
    ordering = ["sort_order"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "final_total", "discount", "status", "payment", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["user__email", "user__full_name", "id"]
    readonly_fields = ["items", "created_at", "updated_at"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    fieldsets = (
        (None, {"fields": ("user", "status", "payment", "coupon")}),
        (_("Valores"), {"fields": ("total", "discount", "final_total")}),
        (_("Detalhes"), {"fields": ("items", "billing_address")}),
        (_("Datas"), {"fields": ("created_at", "updated_at")}),
    )

    actions = ["mark_completed", "mark_cancelled"]

    def mark_completed(self, request, queryset):
        updated = queryset.update(status="completed")
        self.message_user(request, _(f"{updated} encomenda(s) marcada(s) como concluída(s)."))
    mark_completed.short_description = _("Marcar como concluído")

    def mark_cancelled(self, request, queryset):
        updated = queryset.update(status="cancelled")
        self.message_user(request, _(f"{updated} encomenda(s) cancelada(s)."))
    mark_cancelled.short_description = _("Cancelar encomendas")


@admin.register(AffiliateCommission)
class AffiliateCommissionAdmin(admin.ModelAdmin):
    list_display = [
        "affiliate", "referred_user", "order", "commission_value",
        "commission_rate", "status", "paid_at", "created_at",
    ]
    list_filter = ["status", "created_at"]
    search_fields = ["affiliate__email", "affiliate__full_name", "referred_user__email"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    actions = ["approve_commissions", "pay_commissions"]

    def approve_commissions(self, request, queryset):
        updated = queryset.update(status="approved")
        self.message_user(request, _(f"{updated} comissão(ões) aprovada(s)."))
    approve_commissions.short_description = _("Aprovar comissões")

    def pay_commissions(self, request, queryset):
        from django.utils import timezone
        now = timezone.now()
        updated = queryset.update(status="paid", paid_at=now)
        self.message_user(request, _(f"{updated} comissão(ões) marcada(s) como paga(s)."))
    pay_commissions.short_description = _("Marcar como pagas")


@admin.register(AffiliateWithdrawal)
class AffiliateWithdrawalAdmin(admin.ModelAdmin):
    list_display = [
        "affiliate", "amount", "payment_method", "status",
        "approved_by", "processed_at", "created_at",
    ]
    list_filter = ["status", "created_at"]
    search_fields = ["affiliate__email", "affiliate__full_name"]
    readonly_fields = ["created_at"]
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    actions = ["approve_withdrawals", "reject_withdrawals"]

    def approve_withdrawals(self, request, queryset):
        from django.utils import timezone
        now = timezone.now()
        updated = queryset.update(status="approved", approved_by=request.user, processed_at=now)
        self.message_user(request, _(f"{updated} levantamento(s) aprovado(s)."))
    approve_withdrawals.short_description = _("Aprovar levantamentos")

    def reject_withdrawals(self, request, queryset):
        updated = queryset.update(status="rejected")
        self.message_user(request, _(f"{updated} levantamento(s) rejeitado(s)."))
    reject_withdrawals.short_description = _("Rejeitar levantamentos")


@admin.register(AffiliatePayment)
class AffiliatePaymentAdmin(admin.ModelAdmin):
    list_display = [
        "affiliate", "amount", "period_start", "period_end",
        "payment_method", "status", "created_at",
    ]
    list_filter = ["status", "payment_method", "created_at"]
    search_fields = ["affiliate__email", "affiliate__full_name"]
    readonly_fields = ["created_at", "updated_at"]
    ordering = ["-created_at"]
