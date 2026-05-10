from django.contrib import admin
from .models import SiteSetting, AuditLog, BackupLog, SystemHealth


@admin.register(SiteSetting)
class SiteSettingAdmin(admin.ModelAdmin):
    list_display = ("key", "is_public", "created_at", "updated_at")
    list_filter = ("is_public",)
    search_fields = ("key", "description")
    ordering = ("key",)
    fieldsets = (
        (None, {"fields": ("key", "value", "description")}),
        ("Settings", {"fields": ("is_public",)}),
    )


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("action", "model_name", "object_id", "user", "ip_address", "created_at")
    list_filter = ("action", "model_name", "created_at")
    search_fields = ("action", "model_name", "object_id", "ip_address")
    readonly_fields = ("user", "action", "model_name", "object_id", "changes", "ip_address", "user_agent", "created_at")
    date_hierarchy = "created_at"
    ordering = ("-created_at",)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser


@admin.register(BackupLog)
class BackupLogAdmin(admin.ModelAdmin):
    list_display = ("filename", "size", "status", "started_at", "completed_at")
    list_filter = ("status", "created_at")
    search_fields = ("filename", "error_message")
    readonly_fields = ("filename", "size", "status", "started_at", "completed_at", "error_message", "created_at")
    date_hierarchy = "created_at"
    ordering = ("-created_at",)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser


@admin.register(SystemHealth)
class SystemHealthAdmin(admin.ModelAdmin):
    list_display = ("service_name", "status", "last_check", "response_time")
    list_filter = ("service_name", "status", "last_check")
    search_fields = ("service_name", "error_message")
    readonly_fields = ("service_name", "status", "last_check", "response_time", "error_message", "created_at")
    date_hierarchy = "last_check"
    ordering = ("-last_check",)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser
