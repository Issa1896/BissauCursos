from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.translation import gettext_lazy as _


class Product(models.Model):
    class ProductType(models.TextChoices):
        MAIN = "main", _("Principal")
        UPSELL = "upsell", _("Upsell")
        ORDER_BUMP = "order_bump", _("Order Bump")

    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="products",
        verbose_name=_("Curso"),
    )
    title = models.CharField(max_length=255, verbose_name=_("Título"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    price = models.DecimalField(
        max_digits=10, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))], verbose_name=_("Preço")
    )
    promotional_price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True, verbose_name=_("Preço promocional")
    )
    product_type = models.CharField(
        max_length=20, choices=ProductType.choices, default=ProductType.MAIN, verbose_name=_("Tipo de produto")
    )
    is_active = models.BooleanField(default=True, verbose_name=_("Ativo"))
    image = models.URLField(max_length=500, blank=True, default="", verbose_name=_("Imagem"))
    sort_order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        verbose_name = _("Produto")
        verbose_name_plural = _("Produtos")
        ordering = ["sort_order", "created_at"]
        indexes = [
            models.Index(fields=["course", "product_type", "is_active"]),
            models.Index(fields=["product_type"]),
        ]

    def __str__(self) -> str:
        return f"{self.title} — {self.price}"

    @property
    def effective_price(self) -> Decimal:
        if self.promotional_price and self.promotional_price < self.price:
            return self.promotional_price
        return self.price


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", _("Pendente")
        PROCESSING = "processing", _("Processando")
        COMPLETED = "completed", _("Concluído")
        CANCELLED = "cancelled", _("Cancelado")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="orders",
        verbose_name=_("Utilizador"),
    )
    items = models.JSONField(default=list, verbose_name=_("Itens"))
    total = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Total"))
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0, verbose_name=_("Desconto"))
    final_total = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Total final"))
    coupon = models.ForeignKey(
        "payments.Coupon",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
        verbose_name=_("Cupão"),
    )
    payment = models.ForeignKey(
        "payments.Payment",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
        verbose_name=_("Pagamento"),
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name=_("Status")
    )
    billing_address = models.JSONField(default=dict, blank=True, verbose_name=_("Endereço de faturação"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        verbose_name = _("Encomenda")
        verbose_name_plural = _("Encomendas")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["payment"]),
        ]

    def __str__(self) -> str:
        return f"Encomenda #{self.id} — {self.user.full_name} — {self.final_total}"


class AffiliateCommission(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", _("Pendente")
        APPROVED = "approved", _("Aprovado")
        PAID = "paid", _("Pago")
        CANCELLED = "cancelled", _("Cancelado")

    affiliate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="commissions",
        limit_choices_to={"is_affiliate": True},
        verbose_name=_("Afiliado"),
    )
    referred_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="referred_commissions",
        verbose_name=_("Utilizador referido"),
    )
    order = models.ForeignKey(
        Order, on_delete=models.CASCADE, related_name="commissions", verbose_name=_("Encomenda")
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="commissions",
        verbose_name=_("Curso"),
    )
    commission_value = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Valor da comissão"))
    commission_rate = models.DecimalField(max_digits=5, decimal_places=2, verbose_name=_("Taxa de comissão"))
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name=_("Status")
    )
    paid_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Pago em"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Comissão de afiliado")
        verbose_name_plural = _("Comissões de afiliados")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["affiliate", "status"]),
            models.Index(fields=["order"]),
        ]

    def __str__(self) -> str:
        return f"{self.affiliate.full_name} — {self.commission_value} — {self.get_status_display()}"


class AffiliateWithdrawal(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", _("Pendente")
        APPROVED = "approved", _("Aprovado")
        REJECTED = "rejected", _("Rejeitado")
        PAID = "paid", _("Pago")

    affiliate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="withdrawals",
        limit_choices_to={"is_affiliate": True},
        verbose_name=_("Afiliado"),
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Valor"))
    payment_method = models.CharField(max_length=50, verbose_name=_("Método de pagamento"))
    payment_details = models.JSONField(default=dict, blank=True, verbose_name=_("Detalhes do pagamento"))
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name=_("Status")
    )
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="withdrawals_approved",
        verbose_name=_("Aprovado por"),
    )
    processed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Processado em"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Levantamento de afiliado")
        verbose_name_plural = _("Levantamentos de afiliados")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["affiliate", "status"]),
        ]

    def __str__(self) -> str:
        return f"{self.affiliate.full_name} — {self.amount} — {self.get_status_display()}"


class AffiliatePayment(models.Model):
    affiliate = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="affiliate_payments",
        limit_choices_to={"is_affiliate": True},
        verbose_name=_("Afiliado"),
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Valor"))
    period_start = models.DateTimeField(verbose_name=_("Início do período"))
    period_end = models.DateTimeField(verbose_name=_("Fim do período"))
    payment_method = models.CharField(max_length=50, verbose_name=_("Método de pagamento"))
    status = models.CharField(max_length=20, default="pending", verbose_name=_("Status"))
    notes = models.TextField(blank=True, default="", verbose_name=_("Notas"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        verbose_name = _("Pagamento de afiliado")
        verbose_name_plural = _("Pagamentos de afiliados")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.affiliate.full_name} — {self.amount} — {self.status}"
