from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _

from ckeditor.fields import RichTextField
from mptt.models import MPTTModel, TreeForeignKey
from taggit.managers import TaggableManager


class TimeStampedModel(models.Model):
    """Modelo abstrato base que adiciona created_at e updated_at."""

    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Atualizado em"))

    class Meta:
        abstract = True


class Category(MPTTModel, TimeStampedModel):
    """Categoria hierárquica de cursos usando MPTT."""

    name = models.CharField(max_length=255, verbose_name=_("Nome"))
    slug = models.SlugField(max_length=255, unique=True, verbose_name=_("Slug"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    icon = models.CharField(max_length=50, blank=True, default="", verbose_name=_("Ícone"))
    image = models.ImageField(upload_to="categories/", blank=True, null=True, verbose_name=_("Imagem"))
    color = models.CharField(max_length=7, blank=True, default="#3498db", verbose_name=_("Cor"))
    is_active = models.BooleanField(default=True, verbose_name=_("Ativo"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    parent = TreeForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="children",
        verbose_name=_("Categoria pai"),
    )

    class MPTTMeta:
        order_insertion_by = ["order", "name"]

    class Meta:
        verbose_name = _("Categoria")
        verbose_name_plural = _("Categorias")
        ordering = ["order", "name"]

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True)
        super().save(*args, **kwargs)


class Course(TimeStampedModel):
    """Modelo principal de curso da plataforma BissauCursos."""

    class Level(models.TextChoices):
        BEGINNER = "beginner", _("Iniciante")
        INTERMEDIATE = "intermediate", _("Intermediário")
        ADVANCED = "advanced", _("Avançado")
        ALL = "all", _("Todos os níveis")

    class Language(models.TextChoices):
        PT = "pt", _("Português")
        EN = "en", _("English")
        POV = "pov", _("Kriol Guiné-Bissau")

    title = models.CharField(max_length=255, verbose_name=_("Título"))
    slug = models.SlugField(max_length=255, unique=True, verbose_name=_("Slug"))
    subtitle = models.CharField(max_length=500, blank=True, default="", verbose_name=_("Subtítulo"))
    description = RichTextField(config_name="default", verbose_name=_("Descrição"))
    short_description = models.TextField(max_length=300, blank=True, default="", verbose_name=_("Descrição curta"))

    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="courses",
        verbose_name=_("Categoria"),
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="courses_teaching",
        limit_choices_to={"is_teacher": True},
        verbose_name=_("Professor"),
    )

    price_monthly = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, verbose_name=_("Preço mensal")
    )
    price_lifetime = models.DecimalField(
        max_digits=10, decimal_places=2, default=0, verbose_name=_("Preço vitalício")
    )
    promotional_price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True, verbose_name=_("Preço promocional")
    )

    is_free = models.BooleanField(default=False, verbose_name=_("Grátis"))
    has_certificate = models.BooleanField(default=True, verbose_name=_("Tem certificado"))

    thumbnail = models.ImageField(upload_to="courses/thumbnails/", blank=True, null=True, verbose_name=_("Miniatura"))
    video_intro = models.ImageField(upload_to="courses/intros/", blank=True, null=True, verbose_name=_("Vídeo introdutório"))

    level = models.CharField(
        max_length=20, choices=Level.choices, default=Level.BEGINNER, verbose_name=_("Nível")
    )
    language = models.CharField(
        max_length=10, choices=Language.choices, default=Language.PT, verbose_name=_("Idioma")
    )

    duration_hours = models.PositiveIntegerField(default=0, verbose_name=_("Duração (horas)"))
    total_lessons = models.PositiveIntegerField(default=0, verbose_name=_("Total de aulas"))
    total_modules = models.PositiveIntegerField(default=0, verbose_name=_("Total de módulos"))

    requirements = models.JSONField(default=list, blank=True, verbose_name=_("Requisitos"))
    what_you_learn = models.JSONField(default=list, blank=True, verbose_name=_("O que vai aprender"))
    target_audience = models.JSONField(default=list, blank=True, verbose_name=_("Público-alvo"))

    is_published = models.BooleanField(default=False, verbose_name=_("Publicado"))
    is_featured = models.BooleanField(default=False, verbose_name=_("Destacado"))
    is_popular = models.BooleanField(default=False, verbose_name=_("Popular"))

    average_rating = models.DecimalField(
        max_digits=3, decimal_places=2, default=Decimal("0.00"), verbose_name=_("Avaliação média")
    )
    total_enrollments = models.PositiveIntegerField(default=0, verbose_name=_("Total de inscrições"))
    total_reviews = models.PositiveIntegerField(default=0, verbose_name=_("Total de avaliações"))

    tags = TaggableManager(blank=True, verbose_name=_("Tags"))

    seo_title = models.CharField(max_length=70, blank=True, default="", verbose_name=_("Título SEO"))
    seo_description = models.CharField(
        max_length=160, blank=True, default="", verbose_name=_("Descrição SEO")
    )
    seo_keywords = models.CharField(
        max_length=255, blank=True, default="", verbose_name=_("Palavras-chave SEO")
    )

    deleted_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Apagado em"))

    class Meta:
        verbose_name = _("Curso")
        verbose_name_plural = _("Cursos")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["slug"]),
            models.Index(fields=["is_published", "is_featured"]),
            models.Index(fields=["category", "level"]),
            models.Index(fields=["teacher"]),
        ]

    def __str__(self) -> str:
        return self.title

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.title, allow_unicode=True)
        super().save(*args, **kwargs)

    @property
    def effective_price(self) -> Decimal:
        """Retorna o preço efectivo (promocional ou vitalício ou mensal)."""
        if self.is_free:
            return Decimal("0.00")
        if self.promotional_price and self.promotional_price < (self.price_lifetime or self.price_monthly):
            return self.promotional_price
        return self.price_lifetime or self.price_monthly

    @property
    def has_discount(self) -> bool:
        """Verifica se o curso está com desconto."""
        return bool(
            self.promotional_price
            and self.price_lifetime
            and self.promotional_price < self.price_lifetime
        )

    def soft_delete(self) -> None:
        """Marca o curso como apagado (soft delete)."""
        from django.utils import timezone

        self.deleted_at = timezone.now()
        self.is_published = False
        self.save(update_fields=["deleted_at", "is_published"])


class Module(TimeStampedModel):
    """Módulo pertencente a um curso."""

    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="modules", verbose_name=_("Curso")
    )
    title = models.CharField(max_length=255, verbose_name=_("Título"))
    slug = models.SlugField(max_length=255, verbose_name=_("Slug"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    is_free = models.BooleanField(default=False, verbose_name=_("Grátis"))
    estimated_duration = models.PositiveIntegerField(
        default=0, help_text=_("Duração estimada em minutos"), verbose_name=_("Duração estimada")
    )

    class Meta:
        verbose_name = _("Módulo")
        verbose_name_plural = _("Módulos")
        ordering = ["order"]
        unique_together = [["course", "slug"]]
        indexes = [models.Index(fields=["course", "order"])]

    def __str__(self) -> str:
        return f"{self.course.title} — {self.title}"

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.title, allow_unicode=True)
        super().save(*args, **kwargs)


class Lesson(TimeStampedModel):
    """Aula pertencente a um módulo."""

    class LessonType(models.TextChoices):
        VIDEO = "video", _("Vídeo")
        ARTICLE = "article", _("Artigo")
        QUIZ = "quiz", _("Questionário")
        EXERCISE = "exercise", _("Exercício")
        DOWNLOADABLE = "downloadable", _("Descarregável")

    module = models.ForeignKey(
        Module, on_delete=models.CASCADE, related_name="lessons", verbose_name=_("Módulo")
    )
    title = models.CharField(max_length=255, verbose_name=_("Título"))
    slug = models.SlugField(max_length=255, verbose_name=_("Slug"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    content = RichTextField(config_name="default", blank=True, default="", verbose_name=_("Conteúdo"))

    video_url = models.URLField(
        max_length=500, blank=True, default="", verbose_name=_("URL do vídeo")
    )
    video_duration = models.PositiveIntegerField(
        default=0, help_text=_("Duração em segundos"), verbose_name=_("Duração do vídeo")
    )
    video_thumbnail = models.URLField(
        max_length=500, blank=True, default="", verbose_name=_("Miniatura do vídeo")
    )

    lesson_type = models.CharField(
        max_length=20, choices=LessonType.choices, default=LessonType.VIDEO, verbose_name=_("Tipo de aula")
    )
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    is_free = models.BooleanField(default=False, verbose_name=_("Grátis"))
    is_published = models.BooleanField(default=True, verbose_name=_("Publicado"))

    allow_comments = models.BooleanField(default=True, verbose_name=_("Permitir comentários"))
    allow_download = models.BooleanField(default=True, verbose_name=_("Permitir download"))

    attachments = models.JSONField(
        default=list, blank=True, verbose_name=_("Anexos")
    )
    estimated_duration = models.PositiveIntegerField(
        default=0, help_text=_("Duração em minutos"), verbose_name=_("Duração estimada")
    )

    class Meta:
        verbose_name = _("Aula")
        verbose_name_plural = _("Aulas")
        ordering = ["order"]
        unique_together = [["module", "slug"]]
        indexes = [
            models.Index(fields=["module", "order"]),
            models.Index(fields=["lesson_type", "is_published"]),
        ]

    def __str__(self) -> str:
        return f"{self.module.title} — {self.title}"

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.title, allow_unicode=True)
        super().save(*args, **kwargs)


class Enrollment(TimeStampedModel):
    """Inscrição de um estudante num curso."""

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrollments",
        verbose_name=_("Estudante"),
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="enrollments", verbose_name=_("Curso")
    )
    enrolled_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Inscrito em"))
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Concluído em"))
    is_completed = models.BooleanField(default=False, verbose_name=_("Concluído"))
    progress_percentage = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal("0.00"), verbose_name=_("Percentagem de progresso")
    )
    last_accessed = models.DateTimeField(auto_now=True, verbose_name=_("Último acesso"))
    certificate_generated = models.BooleanField(default=False, verbose_name=_("Certificado gerado"))

    class Meta:
        verbose_name = _("Inscrição")
        verbose_name_plural = _("Inscrições")
        unique_together = [["student", "course"]]
        ordering = ["-enrolled_at"]
        indexes = [
            models.Index(fields=["student", "is_completed"]),
            models.Index(fields=["course", "is_completed"]),
        ]

    def __str__(self) -> str:
        return f"{self.student.full_name} → {self.course.title}"


class LessonProgress(TimeStampedModel):
    """Progresso individual de uma aula numa inscrição."""

    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name="lesson_progress",
        verbose_name=_("Inscrição"),
    )
    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="progress_records",
        verbose_name=_("Aula"),
    )
    completed = models.BooleanField(default=False, verbose_name=_("Concluído"))
    completed_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Concluído em"))
    time_watched = models.PositiveIntegerField(
        default=0, help_text=_("Tempo assistido em segundos"), verbose_name=_("Tempo assistido")
    )
    attempts = models.PositiveIntegerField(default=0, verbose_name=_("Tentativas"))
    score = models.DecimalField(
        max_digits=5, decimal_places=2, null=True, blank=True, verbose_name=_("Pontuação")
    )
    last_position = models.JSONField(default=dict, blank=True, verbose_name=_("Última posição"))

    class Meta:
        verbose_name = _("Progresso da aula")
        verbose_name_plural = _("Progressos das aulas")
        unique_together = [["enrollment", "lesson"]]
        indexes = [models.Index(fields=["enrollment", "completed"])]

    def __str__(self) -> str:
        status = "✓" if self.completed else "○"
        return f"{status} {self.lesson.title}"


class Review(TimeStampedModel):
    """Avaliação de um curso feita por um estudante."""

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reviews",
        verbose_name=_("Estudante"),
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="reviews", verbose_name=_("Curso")
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)], verbose_name=_("Avaliação")
    )
    comment = models.TextField(blank=True, default="", verbose_name=_("Comentário"))
    is_approved = models.BooleanField(default=False, verbose_name=_("Aprovado"))

    class Meta:
        verbose_name = _("Avaliação")
        verbose_name_plural = _("Avaliações")
        unique_together = [["student", "course"]]
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["course", "rating"]),
            models.Index(fields=["course", "is_approved"]),
        ]

    def __str__(self) -> str:
        return f"{'★' * self.rating}{'☆' * (5 - self.rating)} {self.student.full_name}"


class Favorite(TimeStampedModel):
    """Curso favoritado por um estudante."""

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
        verbose_name=_("Estudante"),
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="favorited_by", verbose_name=_("Curso")
    )

    class Meta:
        verbose_name = _("Favorito")
        verbose_name_plural = _("Favoritos")
        unique_together = [["student", "course"]]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.student.full_name} ♥ {self.course.title}"


class Note(TimeStampedModel):
    """Anotação pessoal de um estudante sobre uma aula."""

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notes",
        verbose_name=_("Estudante"),
    )
    lesson = models.ForeignKey(
        Lesson, on_delete=models.CASCADE, related_name="notes", verbose_name=_("Aula")
    )
    content = models.TextField(verbose_name=_("Conteúdo"))

    class Meta:
        verbose_name = _("Anotação")
        verbose_name_plural = _("Anotações")
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["student", "lesson"])]

    def __str__(self) -> str:
        return f"Anotação de {self.student.full_name} em {self.lesson.title}"
