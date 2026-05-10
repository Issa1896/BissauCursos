from .base import *

DEBUG = True
ALLOWED_HOSTS = ["*"]

# SQLite para desenvolvimento local (sem dependência de PostgreSQL)
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

# Email no console (não precisa de SendGrid)
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

# Desliga cache com Redis (usa cache local)
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "bissaucursos-dev",
    }
}

# Desliga sessão em cache (usa DB padrão)
SESSION_ENGINE = "django.contrib.sessions.backends.db"
SESSION_CACHE_ALIAS = "default"

# Desliga Celery (tasks rodam síncronas)
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

# SSL desligado em dev
SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
SECURE_HSTS_SECONDS = 0
SECURE_HSTS_PRELOAD = False
SECURE_HSTS_INCLUDE_SUBDOMAINS = False

# CORS liberado
CORS_ALLOW_ALL_ORIGINS = True

# Debug toolbar
INSTALLED_APPS += ["debug_toolbar"]
if "debug_toolbar.middleware.DebugToolbarMiddleware" not in MIDDLEWARE:
    MIDDLEWARE = ["debug_toolbar.middleware.DebugToolbarMiddleware"] + MIDDLEWARE
INTERNAL_IPS = ["127.0.0.1"]

# Remove django-ratelimit em dev (requer cache compartilhado)
INSTALLED_APPS = [app for app in INSTALLED_APPS if app != "django_ratelimit"]

# Remove django.contrib.postgres em dev (SQLite não precisa)
INSTALLED_APPS = [app for app in INSTALLED_APPS if app != "django.contrib.postgres"]

# CSRF trusted origins
CSRF_TRUSTED_ORIGINS = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:8000"]

# Static e Media
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"

# Garante que diretório de logs existe
LOGS_DIR = BASE_DIR / "logs"
LOGS_DIR.mkdir(parents=True, exist_ok=True)
