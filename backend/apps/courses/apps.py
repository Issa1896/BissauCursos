from django.apps import AppConfig


class CoursesConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.courses"
    verbose_name = "Cursos"

    def ready(self):
        try:
            import apps.courses.signals
        except ImportError:
            pass
