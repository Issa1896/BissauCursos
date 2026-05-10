import uuid
from datetime import date as date_type

from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from .managers import CustomUserManager
from .validators import validate_birth_date, validate_phone


class User(AbstractBaseUser, PermissionsMixin):
    """
    Modelo principal de utilizador da plataforma BissauCursos.
    O email é o identificador único para autenticação.
    """

    email = models.EmailField(
        unique=True,
        max_length=255,
        verbose_name=_("Email"),
        error_messages={"unique": _("Este email já está registado.")},
    )
    username = models.CharField(
        max_length=150,
        blank=True,
        null=True,
        verbose_name=_("Nome de utilizador"),
    )
    full_name = models.CharField(
        max_length=255,
        verbose_name=_("Nome completo"),
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        validators=[validate_phone],
        verbose_name=_("Telefone"),
    )
    avatar = models.URLField(
        max_length=500,
        blank=True,
        default="",
        verbose_name=_("Avatar"),
    )
    bio = models.TextField(
        blank=True,
        default="",
        verbose_name=_("Biografia"),
    )
    date_of_birth = models.DateField(
        blank=True,
        null=True,
        validators=[validate_birth_date],
        verbose_name=_("Data de nascimento"),
    )
    country = models.CharField(
        max_length=100,
        blank=True,
        default="",
        verbose_name=_("País"),
    )
    city = models.CharField(
        max_length=100,
        blank=True,
        default="",
        verbose_name=_("Cidade"),
    )
    state = models.CharField(
        max_length=100,
        blank=True,
        default="",
        verbose_name=_("Estado/Província"),
    )

    # Roles
    is_student = models.BooleanField(default=True, verbose_name=_("É estudante"))
    is_teacher = models.BooleanField(default=False, verbose_name=_("É professor"))
    is_affiliate = models.BooleanField(default=False, verbose_name=_("É afiliado"))

    # Status
    is_verified = models.BooleanField(default=False, verbose_name=_("Verificado"))
    email_verified = models.BooleanField(default=False, verbose_name=_("Email verificado"))
    two_factor_enabled = models.BooleanField(default=False, verbose_name=_("2FA ativo"))
    is_active = models.BooleanField(default=True, verbose_name=_("Ativo"))
    is_staff = models.BooleanField(default=False, verbose_name=_("Equipa"))

    # Referral
    referral_code = models.CharField(
        max_length=20,
        unique=True,
        blank=True,
        verbose_name=_("Código de referência"),
    )
    referred_by = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="referrals",
        verbose_name=_("Referido por"),
    )

    # Gamification
    level = models.PositiveIntegerField(default=1, verbose_name=_("Nível"))
    xp_points = models.PositiveIntegerField(default=0, verbose_name=_("Pontos XP"))
    streak_days = models.PositiveIntegerField(default=0, verbose_name=_("Dias consecutivos"))

    # Timestamps
    last_active = models.DateTimeField(default=timezone.now, verbose_name=_("Última atividade"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))
    deleted_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Apagado em"))

    objects = CustomUserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        verbose_name = _("Utilizador")
        verbose_name_plural = _("Utilizadores")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["email"]),
            models.Index(fields=["referral_code"]),
            models.Index(fields=["is_active", "deleted_at"]),
        ]

    def __str__(self) -> str:
        return self.full_name or self.email

    def save(self, *args, **kwargs):
        if not self.referral_code:
            self.referral_code = self._generate_referral_code()
        super().save(*args, **kwargs)

    def _generate_referral_code(self) -> str:
        """Gera um código de referência único baseado no UUID."""
        return uuid.uuid4().hex[:12].upper()

    @property
    def age(self) -> int | None:
        """Calcula a idade do utilizador com base na data de nascimento."""
        if not self.date_of_birth:
            return None
        today = timezone.now().date()
        return (
            today.year
            - self.date_of_birth.year
            - ((today.month, today.day) < (self.date_of_birth.month, self.date_of_birth.day))
        )

    def soft_delete(self) -> None:
        """Marca o utilizador como apagado (soft delete)."""
        self.deleted_at = timezone.now()
        self.is_active = False
        self.save(update_fields=["deleted_at", "is_active"])

    def restore(self) -> None:
        """Restaura um utilizador apagado."""
        self.deleted_at = None
        self.is_active = True
        self.save(update_fields=["deleted_at", "is_active"])

    @property
    def is_deleted(self) -> bool:
        return self.deleted_at is not None

    def add_xp(self, points: int) -> None:
        """Adiciona pontos XP e atualiza o nível automaticamente."""
        self.xp_points += points
        new_level = (self.xp_points // 100) + 1
        if new_level > self.level:
            self.level = new_level
        self.save(update_fields=["xp_points", "level"])

    def update_last_active(self) -> None:
        """Atualiza o timestamp de última atividade."""
        now = timezone.now()
        if self.last_active.date() < now.date():
            from datetime import timedelta
            if self.last_active.date() == now.date() - timedelta(days=1):
                self.streak_days += 1
            else:
                self.streak_days = 0
        self.last_active = now
        self.save(update_fields=["last_active", "streak_days"])
