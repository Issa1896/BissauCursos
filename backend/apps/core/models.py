import uuid
from django.db import models
from django.conf import settings
from django.core.serializers.json import DjangoJSONEncoder


class SiteSetting(models.Model):
    key = models.CharField(max_length=255, unique=True, db_index=True)
    value = models.JSONField(default=dict, encoder=DjangoJSONEncoder)
    description = models.TextField(blank=True, default="")
    is_public = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "core_site_settings"
        verbose_name = "Site Setting"
        verbose_name_plural = "Site Settings"
        ordering = ["key"]

    def __str__(self):
        return self.key


class AuditLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        db_index=True,
    )
    action = models.CharField(max_length=255, db_index=True)
    model_name = models.CharField(max_length=255, db_index=True)
    object_id = models.CharField(max_length=255, blank=True, default="")
    changes = models.JSONField(default=dict, blank=True, encoder=DjangoJSONEncoder)
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    user_agent = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "core_audit_logs"
        verbose_name = "Audit Log"
        verbose_name_plural = "Audit Logs"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} on {self.model_name} by {self.user_id or 'anonymous'}"


class BackupLog(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("running", "Running"),
        ("completed", "Completed"),
        ("failed", "Failed"),
    ]
    filename = models.CharField(max_length=500)
    size = models.BigIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", db_index=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "core_backup_logs"
        verbose_name = "Backup Log"
        verbose_name_plural = "Backup Logs"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.filename} - {self.status}"


class SystemHealth(models.Model):
    service_name = models.CharField(max_length=255, db_index=True)
    status = models.CharField(max_length=50, db_index=True)
    last_check = models.DateTimeField(auto_now=True)
    response_time = models.FloatField(default=0.0)
    error_message = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "core_system_health"
        verbose_name = "System Health"
        verbose_name_plural = "System Health"
        ordering = ["-last_check"]
        indexes = [
            models.Index(fields=["service_name", "status"]),
        ]

    def __str__(self):
        return f"{self.service_name} - {self.status}"
