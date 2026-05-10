from django.conf import settings
from django.db import models
from django.utils.text import slugify
from django.utils.translation import gettext_lazy as _

from ckeditor.fields import RichTextField
from taggit.managers import TaggableManager


class PostCategory(models.Model):
    """Categoria de posts do blog."""

    name = models.CharField(max_length=255, verbose_name=_("Nome"))
    slug = models.SlugField(max_length=255, unique=True, verbose_name=_("Slug"))
    description = models.TextField(blank=True, default="", verbose_name=_("Descrição"))
    color = models.CharField(max_length=7, blank=True, default="#3498db", verbose_name=_("Cor"))
    order = models.PositiveIntegerField(default=0, verbose_name=_("Ordem"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Categoria de Post")
        verbose_name_plural = _("Categorias de Posts")
        ordering = ["order", "name"]

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True)
        super().save(*args, **kwargs)


class Post(models.Model):
    """Modelo principal de post do blog."""

    title = models.CharField(max_length=255, verbose_name=_("Título"))
    slug = models.SlugField(max_length=255, unique=True, verbose_name=_("Slug"))
    content = RichTextField(config_name="default", verbose_name=_("Conteúdo"))
    excerpt = models.TextField(max_length=500, blank=True, default="", verbose_name=_("Excerto"))

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="blog_posts",
        limit_choices_to={"is_teacher": True},
        verbose_name=_("Autor"),
    )
    category = models.ForeignKey(
        PostCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="posts",
        verbose_name=_("Categoria"),
    )

    featured_image = models.ImageField(upload_to="blog/", blank=True, null=True, verbose_name=_("Imagem destacada"))

    tags = TaggableManager(blank=True, verbose_name=_("Tags"))

    is_published = models.BooleanField(default=False, verbose_name=_("Publicado"))
    is_featured = models.BooleanField(default=False, verbose_name=_("Destacado"))
    allow_comments = models.BooleanField(default=True, verbose_name=_("Permitir comentários"))

    seo_title = models.CharField(max_length=70, blank=True, default="", verbose_name=_("Título SEO"))
    seo_description = models.CharField(max_length=160, blank=True, default="", verbose_name=_("Descrição SEO"))
    seo_keywords = models.CharField(max_length=255, blank=True, default="", verbose_name=_("Palavras-chave SEO"))

    published_at = models.DateTimeField(null=True, blank=True, verbose_name=_("Publicado em"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Actualizado em"))

    view_count = models.PositiveIntegerField(default=0, verbose_name=_("Visualizações"))
    estimated_reading_time = models.PositiveIntegerField(default=0, verbose_name=_("Tempo de leitura (min)"))

    class Meta:
        verbose_name = _("Post")
        verbose_name_plural = _("Posts")
        ordering = ["-published_at", "-created_at"]
        indexes = [
            models.Index(fields=["slug"]),
            models.Index(fields=["is_published", "is_featured"]),
            models.Index(fields=["author", "is_published"]),
            models.Index(fields=["category", "is_published"]),
            models.Index(fields=["published_at"]),
        ]

    def __str__(self) -> str:
        return self.title

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = slugify(self.title, allow_unicode=True)
        super().save(*args, **kwargs)

    def increment_view_count(self) -> None:
        """Incrementa o contador de visualizações."""
        Post.objects.filter(pk=self.pk).update(view_count=models.F("view_count") + 1)
        self.view_count += 1


class PostComment(models.Model):
    """Comentário num post do blog."""

    post = models.ForeignKey(
        Post, on_delete=models.CASCADE, related_name="comments", verbose_name=_("Post")
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="blog_comments",
        verbose_name=_("Utilizador"),
    )
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="replies",
        verbose_name=_("Comentário pai"),
    )
    content = models.TextField(verbose_name=_("Conteúdo"))
    is_approved = models.BooleanField(default=False, verbose_name=_("Aprovado"))
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Criado em"))

    class Meta:
        verbose_name = _("Comentário")
        verbose_name_plural = _("Comentários")
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["post", "is_approved"]),
            models.Index(fields=["user", "created_at"]),
        ]

    def __str__(self) -> str:
        return f"Comentário de {self.user.full_name} em {self.post.title}"
