import json
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.conf import settings
from apps.core.models import SiteSetting

User = get_user_model()


class Command(BaseCommand):
    help = "Creates initial seed data for the platform"

    def handle(self, *args, **options):
        self._create_admin_user()
        self._create_site_settings()

        self.stdout.write(self.style.SUCCESS("Seed data created successfully"))

    def _create_admin_user(self):
        if User.objects.filter(is_superuser=True).exists():
            self.stdout.write("Admin user already exists, skipping...")
            return

        admin_email = settings.SEED_ADMIN_EMAIL or "admin@bissaucursos.com"
        admin_password = settings.SEED_ADMIN_PASSWORD or "admin123"

        User.objects.create_superuser(
            email=admin_email,
            password=admin_password,
            is_staff=True,
            is_teacher=True,
        )
        self.stdout.write(f"Admin user created: {admin_email}")

    def _create_site_settings(self):
        defaults = {
            "site_name": {"value": "BissauCursos", "description": "Site name", "is_public": True},
            "site_description": {
                "value": "Plataforma de cursos online da Guiné-Bissau",
                "description": "Site description",
                "is_public": True,
            },
            "contact_email": {
                "value": "contacto@bissaucursos.com",
                "description": "Contact email",
                "is_public": True,
            },
            "maintenance_mode": {
                "value": {"enabled": False, "message": ""},
                "description": "Maintenance mode settings",
                "is_public": False,
            },
            "max_upload_size_mb": {
                "value": 100,
                "description": "Maximum upload size in MB",
                "is_public": False,
            },
            "default_currency": {
                "value": "XOF",
                "description": "Default currency",
                "is_public": True,
            },
            "platform_fee_percent": {
                "value": 10,
                "description": "Platform fee percentage",
                "is_public": False,
            },
            "pagination_page_size": {
                "value": 20,
                "description": "Default pagination page size",
                "is_public": False,
            },
            "enable_registration": {
                "value": True,
                "description": "Enable new user registration",
                "is_public": False,
            },
            "enable_certificates": {
                "value": True,
                "description": "Enable certificate generation",
                "is_public": False,
            },
        }

        for key, data in defaults.items():
            SiteSetting.objects.get_or_create(
                key=key,
                defaults={
                    "value": data["value"],
                    "description": data["description"],
                    "is_public": data["is_public"],
                },
            )

        self.stdout.write(f"Created {len(defaults)} site settings")
