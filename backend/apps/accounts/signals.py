from django.contrib.auth import get_user_model
from django.db.models.signals import post_save
from django.dispatch import receiver

from .tasks import send_welcome_email

User = get_user_model()


@receiver(post_save, sender=User)
def handle_user_created(sender, instance: User, created: bool, **kwargs):
    """
    Signal disparado após criação de um novo utilizador.
    Envia email de boas-vindas de forma assíncrona via Celery.
    """
    if created and instance.email:
        send_welcome_email.delay(instance.id)
