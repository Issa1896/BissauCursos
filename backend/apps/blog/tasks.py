from celery import shared_task
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()


@shared_task
def send_new_post_notification(post_id: int) -> None:
    """
    Envia notificações sobre novo post do blog para utilizadores interessados.
    """
    from apps.notifications.models import Notification
    from .models import Post

    try:
        post = Post.objects.get(id=post_id, is_published=True)
    except Post.DoesNotExist:
        return

    # Notificar utilizadores com preferência de notificações de curso/marketing
    users = User.objects.filter(
        notification_preferences__course_updates=True,
        is_active=True,
    )

    notifications = [
        Notification(
            user=user,
            notification_type=Notification.NotificationType.COURSE,
            title=f"Novo artigo: {post.title}",
            message=post.excerpt or post.title,
            action_url=f"/blog/{post.slug}/",
        )
        for user in users
    ]
    Notification.objects.bulk_create(notifications)


@shared_task
def generate_sitemap() -> None:
    """
    Gera ou actualiza o sitemap do blog para SEO.
    """
    from django.contrib.sitemaps import GenericSitemap
    from django.contrib.sitemaps.views import sitemap
    from django.urls import reverse

    from .models import Post

    # O sitemap é servido pela view padrão do Django; esta task
    # garante que o cache é limpo para reflectir novos posts.
    from django.core.cache import cache
    cache.delete("sitemap-cache-key")


@shared_task
def cleanup_drafts() -> int:
    """
    Apaga rascunhos não publicados com mais de 30 dias.
    """
    from .models import Post

    threshold = timezone.now() - timezone.timedelta(days=30)
    deleted, _ = Post.objects.filter(
        is_published=False,
        created_at__lt=threshold,
    ).delete()
    return deleted
