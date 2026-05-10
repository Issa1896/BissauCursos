from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.sitemaps.views import sitemap
from django.shortcuts import redirect
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView
from apps.core.views import HomeView, api_root, health_check

urlpatterns = [
    # Home / Health
    path("", HomeView.as_view(), name="home"),
    path("api/", api_root, name="api-root"),
    path("health/", health_check, name="health-check"),

    # Admin
    path("admin/", admin.site.urls),
    path("admin/hijack/", include("hijack.urls")),

    # API v1
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/courses/", include("apps.courses.urls")),
    path("api/v1/payments/", include("apps.payments.urls")),
    path("api/v1/marketplace/", include("apps.marketplace.urls")),
    path("api/v1/certificates/", include("apps.certificates.urls")),
    path("api/v1/gamification/", include("apps.gamification.urls")),
    path("api/v1/blog/", include("apps.blog.urls")),
    path("api/v1/support/", include("apps.support.urls")),
    path("api/v1/notifications/", include("apps.notifications.urls")),

    # Webhooks
    path("webhooks/", include("apps.payments.urls")),

    # API Docs
    path("api/docs/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/swagger/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/docs/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),

    # Sitemap
    path("sitemap.xml/", sitemap, name="sitemap"),
    path("robots.txt/", include("robots.urls")),

    # Django allauth
    path("accounts/", include("allauth.urls")),
]

# Serve media and static files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    if "debug_toolbar" in settings.INSTALLED_APPS:
        urlpatterns.append(path("__debug__/", include("debug_toolbar.urls")))
