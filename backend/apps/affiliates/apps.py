from django.apps import AppConfig


class AffiliatesConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.affiliates"
    verbose_name = "Afiliados"

    def ready(self):
        try:
            import apps.affiliates.signals
        except ImportError:
            pass
