from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.translation import gettext_lazy as _
from import_export.admin import ExportActionMixin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin, ExportActionMixin):
    """
    Admin personalizado para gestão de utilizadores.
    Permite filtros, busca e exportação de dados.
    """

    list_display = [
        "email",
        "full_name",
        "is_student",
        "is_teacher",
        "is_affiliate",
        "is_verified",
        "is_active",
        "level",
        "created_at",
    ]
    list_filter = [
        "is_student",
        "is_teacher",
        "is_affiliate",
        "is_verified",
        "email_verified",
        "two_factor_enabled",
        "is_active",
        "is_staff",
        "is_superuser",
        "level",
        "country",
        "created_at",
    ]
    search_fields = ["email", "full_name", "phone", "referral_code"]
    ordering = ["-created_at"]
    date_hierarchy = "created_at"

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (_("Informação Pessoal"), {
            "fields": (
                "full_name",
                "username",
                "phone",
                "avatar",
                "bio",
                "date_of_birth",
                "country",
                "city",
                "state",
            ),
        }),
        (_("Roles"), {
            "fields": ("is_student", "is_teacher", "is_affiliate"),
        }),
        (_("Permissões"), {
            "fields": (
                "is_active",
                "is_staff",
                "is_superuser",
                "is_verified",
                "email_verified",
                "two_factor_enabled",
                "groups",
                "user_permissions",
            ),
        }),
        (_("Referral"), {
            "fields": ("referral_code", "referred_by"),
        }),
        (_("Gamificação"), {
            "fields": ("level", "xp_points", "streak_days", "last_active"),
        }),
        (_("Datas"), {
            "fields": ("last_login", "created_at", "updated_at", "deleted_at"),
        }),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "full_name", "password1", "password2"),
        }),
    )

    readonly_fields = [
        "referral_code",
        "level",
        "xp_points",
        "streak_days",
        "last_active",
        "created_at",
        "updated_at",
        "deleted_at",
        "last_login",
    ]

    actions = [
        "make_verified",
        "make_unverified",
        "activate_users",
        "deactivate_users",
        "export_as_csv",
    ]

    def make_verified(self, request, queryset):
        """Marca utilizadores seleccionados como verificados."""
        updated = queryset.update(is_verified=True, email_verified=True)
        self.message_user(request, _(f"{updated} utilizador(es) verificado(s)."))

    make_verified.short_description = _("Marcar como verificado")

    def make_unverified(self, request, queryset):
        """Remove verificação dos utilizadores seleccionados."""
        updated = queryset.update(is_verified=False, email_verified=False)
        self.message_user(request, _(f"{updated} utilizador(es) desverificado(s)."))

    make_unverified.short_description = _("Marcar como não verificado")

    def activate_users(self, request, queryset):
        """Activa contas dos utilizadores seleccionados."""
        updated = queryset.update(is_active=True, deleted_at=None)
        self.message_user(request, _(f"{updated} conta(s) activada(s)."))

    activate_users.short_description = _("Activar contas")

    def deactivate_users(self, request, queryset):
        """Desactiva contas dos utilizadores seleccionados."""
        from django.utils import timezone
        updated = queryset.update(is_active=False, deleted_at=timezone.now())
        self.message_user(request, _(f"{updated} conta(s) desactivada(s)."))

    deactivate_users.short_description = _("Desactivar contas")
