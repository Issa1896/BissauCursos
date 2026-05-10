import logging
from datetime import timedelta
from celery import shared_task
from django.utils import timezone
from django.core.management import call_command
from .models import AuditLog, SystemHealth
from .services import BackupService, CacheService

logger = logging.getLogger(__name__)


@shared_task
def run_database_backup():
    logger.info("Starting database backup task")
    BackupService.create_database_backup()


@shared_task
def cleanup_old_audit_logs(days=90):
    cutoff = timezone.now() - timedelta(days=days)
    deleted, _ = AuditLog.objects.filter(created_at__lt=cutoff).delete()
    logger.info(f"Cleaned up {deleted} old audit logs older than {days} days")
    return deleted


@shared_task
def check_system_health():
    checks = {
        "database": _check_database,
        "cache": _check_cache,
        "celery": _check_celery,
    }
    for service_name, check_func in checks.items():
        try:
            result = check_func()
            SystemHealth.objects.create(
                service_name=service_name,
                status=result["status"],
                response_time=result["response_time"],
            )
        except Exception as e:
            SystemHealth.objects.create(
                service_name=service_name,
                status="unhealthy",
                error_message=str(e),
            )


def _check_database():
    import time
    from django.db import connection
    start = time.time()
    with connection.cursor() as cursor:
        cursor.execute("SELECT 1")
    response_time = (time.time() - start) * 1000
    return {"status": "healthy", "response_time": response_time}


def _check_cache():
    import time
    start = time.time()
    CacheService.set("health_check", 1, timeout=5)
    CacheService.get("health_check")
    CacheService.delete("health_check")
    response_time = (time.time() - start) * 1000
    return {"status": "healthy", "response_time": response_time}


def _check_celery():
    import time
    from celery.task.control import inspect
    start = time.time()
    i = inspect()
    workers = i.ping()
    if not workers:
        raise Exception("No celery workers available")
    response_time = (time.time() - start) * 1000
    return {"status": "healthy", "response_time": response_time}


@shared_task
def send_scheduled_notifications():
    from apps.notifications.models import Notification
    pending = Notification.objects.filter(
        scheduled_at__lte=timezone.now(), sent_at__isnull=True
    )
    count = 0
    for notification in pending:
        try:
            notification.send()
            count += 1
        except Exception as e:
            logger.error(f"Failed to send notification {notification.pk}: {e}")
    logger.info(f"Sent {count} scheduled notifications")
    return count


@shared_task
def generate_site_sitemap():
    from django.contrib.sitemaps import GenericSitemap
    from django.contrib.sites.models import Site
    from django.core.cache import cache
    from io import StringIO

    buf = StringIO()
    call_command("sitemap", stdout=buf)
    cache.set("sitemap_content", buf.getvalue(), timeout=86400)
    logger.info("Sitemap generated and cached")
    return buf.getvalue()
