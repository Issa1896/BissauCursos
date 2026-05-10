from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Post, PostCategory, PostComment


@admin.register(PostCategory)
class PostCategoryAdmin(admin.ModelAdmin):
    """Admin de categorias de posts."""

    list_display = ["name", "slug", "color", "order", "post_count"]
    search_fields = ["name", "slug", "description"]
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ["order", "color"]

    def post_count(self, obj: PostCategory) -> int:
        return obj.posts.count()

    post_count.short_description = _("Posts")


class PostCommentInline(admin.TabularInline):
    """Inline de comentários no admin do post."""

    model = PostComment
    extra = 0
    fields = ["user", "content", "is_approved", "created_at"]
    readonly_fields = ["user", "content", "created_at"]


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    """Admin completo de posts com CKEditor, SEO e acções."""

    list_display = [
        "title", "author", "category", "is_published", "is_featured",
        "view_count", "estimated_reading_time", "published_at",
    ]
    list_filter = ["is_published", "is_featured", "allow_comments", "category", "created_at"]
    search_fields = ["title", "slug", "content", "excerpt", "author__full_name"]
    prepopulated_fields = {"slug": ("title",)}
    # tags uses TaggableManager - não compatível com filter_horizontal
    date_hierarchy = "published_at"
    ordering = ["-published_at", "-created_at"]

    fieldsets = (
        (
            _("Informação Básica"),
            {
                "fields": (
                    "title", "slug", "content", "excerpt",
                    "author", "category",
                )
            },
        ),
        (
            _("Multimédia"),
            {"fields": ("featured_image",)},
        ),
        (
            _("Tags"),
            {"fields": ("tags",)},
        ),
        (
            _("Publicação"),
            {
                "fields": (
                    "is_published", "is_featured", "allow_comments",
                    "published_at",
                )
            },
        ),
        (
            _("SEO"),
            {
                "fields": (
                    "seo_title", "seo_description", "seo_keywords",
                )
            },
        ),
        (
            _("Estatísticas"),
            {
                "fields": ("view_count", "estimated_reading_time"),
                "classes": ("collapse",),
            },
        ),
        (
            _("Datas"),
            {
                "fields": ("created_at", "updated_at"),
                "classes": ("collapse",),
            },
        ),
    )

    readonly_fields = ["view_count", "estimated_reading_time", "created_at", "updated_at"]

    actions = [
        "publish_posts", "unpublish_posts",
        "feature_posts", "unfeature_posts",
    ]

    def publish_posts(self, request, queryset):
        updated = queryset.update(is_published=True)
        self.message_user(request, _(f"{updated} post(s) publicado(s)."))

    publish_posts.short_description = _("Publicar posts seleccionados")

    def unpublish_posts(self, request, queryset):
        updated = queryset.update(is_published=False)
        self.message_user(request, _(f"{updated} post(s) despublicado(s)."))

    unpublish_posts.short_description = _("Despublicar posts seleccionados")

    def feature_posts(self, request, queryset):
        updated = queryset.update(is_featured=True)
        self.message_user(request, _(f"{updated} post(s) destacado(s)."))

    feature_posts.short_description = _("Destacar posts seleccionados")

    def unfeature_posts(self, request, queryset):
        updated = queryset.update(is_featured=False)
        self.message_user(request, _(f"{updated} post(s) não destacado(s)."))

    unfeature_posts.short_description = _("Remover destaque dos posts")


@admin.register(PostComment)
class PostCommentAdmin(admin.ModelAdmin):
    """Admin de comentários com aprovação manual."""

    list_display = ["user", "post", "truncated_content", "is_approved", "created_at"]
    list_filter = ["is_approved", "created_at"]
    search_fields = ["user__full_name", "user__email", "post__title", "content"]
    list_editable = ["is_approved"]
    date_hierarchy = "created_at"
    actions = ["approve_comments", "reject_comments"]

    def truncated_content(self, obj: PostComment) -> str:
        return obj.content[:75] + "..." if len(obj.content) > 75 else obj.content

    truncated_content.short_description = _("Conteúdo")

    def approve_comments(self, request, queryset):
        updated = queryset.update(is_approved=True)
        self.message_user(request, _(f"{updated} comentário(s) aprovado(s)."))

    approve_comments.short_description = _("Aprovar comentários seleccionados")

    def reject_comments(self, request, queryset):
        updated = queryset.update(is_approved=False)
        self.message_user(request, _(f"{updated} comentário(s) rejeitado(s)."))

    reject_comments.short_description = _("Rejeitar comentários seleccionados")
