from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.translation import gettext_lazy as _


class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", _("Pendente")
        PROCESSING = "processing", _("Processando")
        COMPLETED = "completed", _("Concluído")
        FAILED = "failed", _("Falhou")
        REFUNDED = "refunded", _("Reembolsado")
        CHARGEBACK = "chargeback", _("Chargeback")

    class PaymentMethod(models.TextChoices):
        STRIPE = "stripe", "Stripe"
        PAYPAL = "paypal", "PayPal"
        MERCADOPAGO = "mercadopago", "MercadoPago"

    class PaymentType(models.TextChoices):
        ONE_TIME = "one_time", _("Pagamento único")
        SUBSCRIPTION = "subscription", _("Assinatura")
        AFFILIATE_COMMISSION = "affiliate_commission", _("Comissão de afiliado")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payments",
        verbose_name=_("Utilizador"),
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payments",
        verbose_name=_("Curso"),
    )
    enrollment = models.ForeignKey(
        "courses.Enrollment",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payments",
        verbose_name=_("Inscrição"),
    )
    amount = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))], verbose_name=_("Valor")
    )
    currency = models.CharField(max_length=10, default="BRL", verbose_name=_("Moeda"))
    payment_method = models.CharField(
        max_length=20, choices=PaymentMethod.choices, verbose_name=_("Método de pagamento")
    )
    payment_id = models.CharField(max_length=255, unique=True, verbose_name=_("ID do pagamento"))
    gateway_response = models.JSONField(default=dict, blank=True, verbose_name=_("Resposta do gateway"))
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name=_("Status")
    )
    payment_type = models.CharField(
        max_length=25, choices=PaymentType.choices, default=PaymentType.ONE_TIME, verbose_name=_("Tipo de pagamento")
    )
    subscription = models.ForeignKey(
        "Subscription",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payments",
        verbose_name=_("Assinatura"),
    )
    coupon = models.ForeignKey(
        "Coupon",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payments",
        verbose_name=_("Cupão"),
    )
    affiliate_commission = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True, verbose_name=_("Comissão de afiliado")
    )
    metadata = models.JSONField(default=dict, blank=True, verbose_name=_("Metadados"))
    receipt_url = models.URLField(max_length=500, blank=True, default="", verbose_name=_("URL do recibo"))
    refund_reason = models.TextField(blank=True, default="", verbose_name=_("Motivo do reembolso"))
    paid_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Pago em"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        verbose_name = _("Pagamento")
        verbose_name_plural = _("Pagamentos")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["payment_id"]),
            models.Index(fields=["payment_method", "status"]),
            models.Index(fields=["paid_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.full_name} — {self.amount} {self.currency} [{self.get_status_display()}]"

    def mark_completed(self) -> None:
        from django.utils import timezone
        self.status = self.Status.COMPLETED
        self.paid_at = timezone.now()
        self.save(update_fields=["status", "paid_at", "updated_at"])

    def mark_failed(self, reason: str = "") -> None:
        self.status = self.Status.FAILED
        if reason:
            self.gateway_response["failure_reason"] = reason
        self.save(update_fields=["status", "gateway_response", "updated_at"])

    def mark_refunded(self, reason: str = "") -> None:
        self.status = self.Status.REFUNDED
        if reason:
            self.refund_reason = reason
        self.save(update_fields=["status", "refund_reason", "updated_at"])


class Subscription(models.Model):
    class PlanType(models.TextChoices):
        MONTHLY = "monthly", _("Mensal")
        YEARLY = "yearly", _("Anual")
        LIFETIME = "lifetime", _("Vitalício")

    class Status(models.TextChoices):
        ACTIVE = "active", _("Ativo")
        PAUSED = "paused", _("Pausado")
        CANCELLED = "cancelled", _("Cancelado")
        EXPIRED = "expired", _("Expirado")
        TRIALING = "trialing", _("Em teste")

    class PaymentMethod(models.TextChoices):
        STRIPE = "stripe", "Stripe"
        PAYPAL = "paypal", "PayPal"
        MERCADOPAGO = "mercadopago", "MercadoPago"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="subscriptions",
        verbose_name=_("Utilizador"),
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="subscriptions",
        verbose_name=_("Curso"),
    )
    plan_type = models.CharField(max_length=20, choices=PlanType.choices, verbose_name=_("Tipo de plano"))
    gateway_subscription_id = models.CharField(max_length=255, unique=True, verbose_name=_("ID da assinatura no gateway"))
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ACTIVE, verbose_name=_("Status")
    )
    current_period_start = models.DateTimeField(verbose_name=_("Início do período atual"))
    current_period_end = models.DateTimeField(verbose_name=_("Fim do período atual"))
    trial_end = models.DateTimeField(null=True, blank=True, verbose_name=_("Fim do teste"))
    cancelled_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Cancelado em"))
    next_billing_date = models.DateTimeField(null=True, blank=True, verbose_name=_("Próxima cobrança"))
    payment_method = models.CharField(
        max_length=20, choices=PaymentMethod.choices, verbose_name=_("Método de pagamento")
    )
    metadata = models.JSONField(default=dict, blank=True, verbose_name=_("Metadados"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        verbose_name = _("Assinatura")
        verbose_name_plural = _("Assinaturas")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["gateway_subscription_id"]),
            models.Index(fields=["next_billing_date"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.full_name} — {self.get_plan_type_display()} [{self.get_status_display()}]"

    def cancel(self) -> None:
        from django.utils import timezone
        self.status = self.Status.CANCELLED
        self.cancelled_at = timezone.now()
        self.save(update_fields=["status", "cancelled_at", "updated_at"])

    def is_expired(self) -> bool:
        from django.utils import timezone
        return self.current_period_end < timezone.now() and self.status in (
            self.Status.ACTIVE, self.Status.PAUSED,
        )


class Coupon(models.Model):
    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", _("Percentagem")
        FIXED = "fixed", _("Valor fixo")

    code = models.CharField(max_length=50, unique=True, verbose_name=_("Código"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    discount_type = models.CharField(
        max_length=20, choices=DiscountType.choices, verbose_name=_("Tipo de desconto")
    )
    discount_value = models.DecimalField(max_digits=10, decimal_places=2, verbose_name=_("Valor do desconto"))
    max_uses = models.PositiveIntegerField(default=0, verbose_name=_("Usos máximos"))
    max_uses_per_user = models.PositiveIntegerField(default=1, verbose_name=_("Usos máximos por utilizador"))
    used_count = models.PositiveIntegerField(default=0, verbose_name=_("Usos actuais"))
    is_active = models.BooleanField(default=True, verbose_name=_("Ativo"))
    is_expired = models.BooleanField(default=False, verbose_name=_("Expirado"))
    valid_from = models.DateTimeField(verbose_name=_("Válido de"))
    valid_until = models.DateTimeField(verbose_name=_("Válido até"))
    min_order_value = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True, verbose_name=_("Valor mínimo da encomenda")
    )
    applicable_courses = models.ManyToManyField(
        "courses.Course", blank=True, related_name="coupons", verbose_name=_("Cursos aplicáveis")
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="coupons_created",
        verbose_name=_("Criado por"),
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        verbose_name = _("Cupão")
        verbose_name_plural = _("Cupões")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["code"]),
            models.Index(fields=["is_active", "is_expired", "valid_until"]),
        ]

    def __str__(self) -> str:
        return self.code

    def is_valid(self) -> bool:
        from django.utils import timezone
        now = timezone.now()
        if not self.is_active or self.is_expired:
            return False
        if self.max_uses > 0 and self.used_count >= self.max_uses:
            return False
        if now < self.valid_from or now > self.valid_until:
            return False
        return True

    def can_user_use(self, user) -> bool:
        if self.is_expired or not self.is_active:
            return False
        user_uses = self.payments.filter(user=user, status__in=[
            Payment.Status.COMPLETED, Payment.Status.PENDING, Payment.Status.PROCESSING,
        ]).count()
        return user_uses < self.max_uses_per_user

    def apply_discount(self, amount: Decimal) -> Decimal:
        if self.discount_type == self.DiscountType.PERCENTAGE:
            discount = amount * (self.discount_value / Decimal("100"))
            return max(amount - discount, Decimal("0"))
        return max(amount - self.discount_value, Decimal("0"))


class Transaction(models.Model):
    class TransactionType(models.TextChoices):
        PAYMENT = "payment", _("Pagamento")
        REFUND = "refund", _("Reembolso")
        COMMISSION = "commission", _("Comissão")
        WITHDRAWAL = "withdrawal", _("Levantamento")
        ADJUSTMENT = "adjustment", _("Ajuste")

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="transactions",
        verbose_name=_("Utilizador"),
    )
    payment = models.ForeignKey(
        Payment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transactions",
        verbose_name=_("Pagamento"),
    )
    transaction_type = models.CharField(
        max_length=20, choices=TransactionType.choices, verbose_name=_("Tipo de transação")
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Valor"))
    balance_before = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Saldo anterior"))
    balance_after = models.DecimalField(max_digits=12, decimal_places=2, verbose_name=_("Saldo posterior"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    metadata = models.JSONField(default=dict, blank=True, verbose_name=_("Metadados"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Transação")
        verbose_name_plural = _("Transações")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "transaction_type"]),
            models.Index(fields=["payment"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.full_name} — {self.get_transaction_type_display()} — {self.amount}"
