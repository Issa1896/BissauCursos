import json
import time
from django.utils import timezone
from django.conf import settings
from django.http import JsonResponse
from django.urls import resolve
from .models import AuditLog, SiteSetting


class SecurityMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response["X-Content-Type-Options"] = "nosniff"
        response["X-Frame-Options"] = "DENY"
        response["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response["Permissions-Policy"] = (
            "camera=(), microphone=(), geolocation=(), interest-cohort=()"
        )
        if hasattr(settings, "SECURE_HSTS_SECONDS") and settings.SECURE_HSTS_SECONDS:
            response["Strict-Transport-Security"] = (
                f"max-age={settings.SECURE_HSTS_SECONDS}; includeSubDomains"
            )
        return response


class AuditMiddleware:
    SAFE_METHODS = ("GET", "HEAD", "OPTIONS")

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method in self.SAFE_METHODS:
            return self.get_response(request)

        if not request.user or not request.user.is_authenticated:
            return self.get_response(request)

        if not request.user.is_staff and not getattr(request.user, "is_teacher", False):
            return self.get_response(request)

        response = self.get_response(request)

        try:
            if response.status_code < 400:
                return response
            match = resolve(request.path_info)
            AuditLog.objects.create(
                user=request.user,
                action=f"{request.method} {match.route}" if hasattr(match, "route") else request.method,
                model_name=match.func.__module__ if hasattr(match, "func") else "unknown",
                object_id=request.resolver_match.kwargs.get("pk", "") if hasattr(request, "resolver_match") else "",
                changes={"path": request.path, "status_code": response.status_code},
                ip_address=self._get_client_ip(request),
                user_agent={"raw": request.META.get("HTTP_USER_AGENT", "")},
            )
        except Exception:
            pass

        return response

    @staticmethod
    def _get_client_ip(request):
        x_forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
        if x_forwarded_for:
            return x_forwarded_for.split(",")[0].strip()
        return request.META.get("REMOTE_ADDR")


class TimezoneMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.user.is_authenticated:
            tz = getattr(request.user, "timezone", None)
            if tz:
                try:
                    import pytz
                    timezone.activate(pytz.timezone(tz))
                except Exception:
                    timezone.deactivate()
            else:
                timezone.deactivate()
        else:
            timezone.deactivate()
        return self.get_response(request)


class MaintenanceMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith("/admin/") or request.path.startswith("/api/docs/"):
            return self.get_response(request)

        if request.user.is_authenticated and request.user.is_staff:
            return self.get_response(request)

        try:
            setting = SiteSetting.objects.get(key="maintenance_mode")
            if setting.value.get("enabled", False) is True:
                return JsonResponse(
                    {
                        "success": False,
                        "error": {
                            "code": "maintenance_mode",
                            "message": setting.value.get(
                                "message", "Site is under maintenance. Please try again later."
                            ),
                        },
                    },
                    status=503,
                )
        except SiteSetting.DoesNotExist:
            pass

        return self.get_response(request)
