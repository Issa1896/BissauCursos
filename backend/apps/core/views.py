from django.shortcuts import render
from django.conf import settings
from django.views.generic import TemplateView, RedirectView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema


class HomeView(TemplateView):
    template_name = "core/home.html"

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx["frontend_url"] = settings.FRONTEND_URL
        ctx["api_url"] = "/api/v1/"
        ctx["swagger_url"] = "/api/docs/swagger/"
        ctx["admin_url"] = "/admin/"
        return ctx


@extend_schema(exclude=True)
@api_view(["GET"])
@permission_classes([AllowAny])
def api_root(request):
    return Response(
        {
            "message": "BissauCursos API",
            "version": "1.0.0",
            "documentation": request.build_absolute_uri("/api/docs/swagger/"),
            "endpoints": {
                "auth": "/api/v1/auth/",
                "courses": "/api/v1/courses/",
                "payments": "/api/v1/payments/",
                "marketplace": "/api/v1/marketplace/",
                "certificates": "/api/v1/certificates/",
                "gamification": "/api/v1/gamification/",
                "blog": "/api/v1/blog/",
                "support": "/api/v1/support/",
                "notifications": "/api/v1/notifications/",
            },
        }
    )


@extend_schema(exclude=True)
@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response({"status": "ok", "version": "1.0.0"})
