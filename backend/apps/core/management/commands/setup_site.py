from django.core.management.base import BaseCommand
from django.core.management import call_command
from django.contrib.sites.models import Site
from django.conf import settings


class Command(BaseCommand):
    help = "First-run setup for the platform"

    def handle(self, *args, **options):
        self._setup_site()
        self._generate_sitemap()
        self._seed_data()

        self.stdout.write(self.style.SUCCESS("Site setup completed successfully"))

    def _setup_site(self):
        domain = getattr(settings, "SITE_DOMAIN", "bissaucursos.com")
        name = getattr(settings, "SITE_NAME", "BissauCursos")
        site, created = Site.objects.get_or_create(
            pk=settings.SITE_ID,
            defaults={"domain": domain, "name": name},
        )
        if not created:
            site.domain = domain
            site.name = name
            site.save()
        self.stdout.write(f'Site configured: {site.domain} ({site.name})')

    def _generate_sitemap(self):
        try:
            call_command("sitemap")
            self.stdout.write("Sitemap generated")
        except Exception as e:
            self.stdout.write(self.style.WARNING(f"Sitemap generation skipped: {e}"))

    def _seed_data(self):
        try:
            call_command("seed_data")
        except Exception as e:
            self.stdout.write(self.style.WARNING(f"Seed data skipped: {e}"))
