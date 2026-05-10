from django.contrib import admin
from django.utils.translation import gettext_lazy as _
from mptt.admin import DraggableMPTTAdmin

from .models import (
    Category,
    Course,
    Enrollment,
    Favorite,
    Lesson,
    Module,
    Note,
    Review,
)


# ── Categoria ──────────────────────────────────────────────────────────────

@admin.register(Category)
class CategoryAdmin(DraggableMPTTAdmin):
    """Admin com suporte a arrastar e soltar para categorias MPTT."""

    list_display = [
        "tree_actions",
        "indented_title",
        "is_active",
        "order",
        "course_count",
    ]
    list_filter = ["is_active"]
    search_fields = ["name", "slug", "description"]
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ["order", "is_active"]

    def course_count(self, obj: Category) -> int:
        """Número de cursos na categoria."""
        return obj.courses.count()

    course_count.short_description = _("Cursos")


# ── Inlines ────────────────────────────────────────────────────────────────

class ModuleInline(admin.TabularInline):
    """Inline de módulos no admin do curso."""

    model = Module
    extra = 1
    fields = ["title", "order", "is_free", "estimated_duration"]
    prepopulated_fields = {"slug": ("title",)}


class LessonInline(admin.TabularInline):
    """Inline de aulas no admin do módulo (usado via CourseAdmin)."""

    model = Lesson
    extra = 1
    fields = [
        "title",
        "lesson_type",
        "order",
        "is_published",
        "is_free",
        "estimated_duration",
    ]
    prepopulated_fields = {"slug": ("title",)}


# ── Curso ──────────────────────────────────────────────────────────────────

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    """Admin completo de cursos com filtros, busca e inlines."""

    list_display = [
        "title",
        "teacher",
        "category",
        "level",
        "language",
        "is_published",
        "is_featured",
        "is_popular",
        "price_lifetime",
        "average_rating",
        "total_enrollments",
    ]
    list_filter = [
        "is_published",
        "is_featured",
        "is_popular",
        "level",
        "language",
        "is_free",
        "has_certificate",
        "category",
        "created_at",
    ]
    search_fields = ["title", "slug", "subtitle", "teacher__full_name"]
    prepopulated_fields = {"slug": ("title",)}
    inlines = [ModuleInline]
    # tags usa TaggableManager - não compatível com filter_horizontal
    date_hierarchy = "created_at"
    ordering = ["-created_at"]

    fieldsets = (
        (
            _("Informação Básica"),
            {
                "fields": (
                    "title",
                    "slug",
                    "subtitle",
                    "description",
                    "short_description",
                    "category",
                    "teacher",
                )
            },
        ),
        (
            _("Preços"),
            {
                "fields": (
                    "price_monthly",
                    "price_lifetime",
                    "promotional_price",
                    "is_free",
                )
            },
        ),
        (
            _("Multimédia"),
            {
                "fields": ("thumbnail", "video_intro"),
            },
        ),
        (
            _("Conteúdo"),
            {
                "fields": (
                    "level",
                    "language",
                    "duration_hours",
                    "total_lessons",
                    "total_modules",
                )
            },
        ),
        (
            _("Detalhes do Curso"),
            {
                "fields": (
                    "requirements",
                    "what_you_learn",
                    "target_audience",
                )
            },
        ),
        (
            _("Publicação"),
            {
                "fields": (
                    "is_published",
                    "is_featured",
                    "is_popular",
                    "has_certificate",
                )
            },
        ),
        (
            _("Estatísticas"),
            {
                "fields": (
                    "average_rating",
                    "total_enrollments",
                    "total_reviews",
                )
            },
        ),
        (
            _("Tags"),
            {"fields": ("tags",)},
        ),
        (
            _("SEO"),
            {
                "fields": (
                    "seo_title",
                    "seo_description",
                    "seo_keywords",
                )
            },
        ),
        (
            _("Datas"),
            {
                "fields": ("created_at", "updated_at", "deleted_at"),
                "classes": ("collapse",),
            },
        ),
    )

    readonly_fields = [
        "created_at",
        "updated_at",
        "deleted_at",
        "average_rating",
        "total_enrollments",
        "total_reviews",
    ]

    actions = [
        "publish_courses",
        "unpublish_courses",
        "feature_courses",
        "unfeature_courses",
    ]

    def publish_courses(self, request, queryset):
        """Publica os cursos seleccionados."""
        updated = queryset.update(is_published=True)
        self.message_user(request, _(f"{updated} curso(s) publicado(s)."))

    publish_courses.short_description = _("Publicar cursos seleccionados")

    def unpublish_courses(self, request, queryset):
        """Despublica os cursos seleccionados."""
        updated = queryset.update(is_published=False)
        self.message_user(request, _(f"{updated} curso(s) despublicado(s)."))

    unpublish_courses.short_description = _("Despublicar cursos seleccionados")

    def feature_courses(self, request, queryset):
        """Destaca os cursos seleccionados."""
        updated = queryset.update(is_featured=True)
        self.message_user(request, _(f"{updated} curso(s) destacado(s)."))

    feature_courses.short_description = _("Destacar cursos seleccionados")

    def unfeature_courses(self, request, queryset):
        """Remove destaque dos cursos seleccionados."""
        updated = queryset.update(is_featured=False)
        self.message_user(request, _(f"{updated} curso(s) não destacado(s)."))

    unfeature_courses.short_description = _("Remover destaque dos cursos")


# ── Inscrição ──────────────────────────────────────────────────────────────

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    """Admin de inscrições com filtros e busca."""

    list_display = [
        "student",
        "course",
        "enrolled_at",
        "is_completed",
        "progress_percentage",
        "certificate_generated",
    ]
    list_filter = [
        "is_completed",
        "certificate_generated",
        "enrolled_at",
        "completed_at",
    ]
    search_fields = [
        "student__full_name",
        "student__email",
        "course__title",
    ]
    date_hierarchy = "enrolled_at"
    ordering = ["-enrolled_at"]
    readonly_fields = [
        "enrolled_at",
        "completed_at",
        "last_accessed",
        "progress_percentage",
    ]


# ── Avaliação ──────────────────────────────────────────────────────────────

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    """Admin de avaliações com aprovação manual."""

    list_display = [
        "student",
        "course",
        "rating",
        "is_approved",
        "created_at",
    ]
    list_filter = ["is_approved", "rating", "created_at"]
    search_fields = [
        "student__full_name",
        "course__title",
        "comment",
    ]
    list_editable = ["is_approved"]
    date_hierarchy = "created_at"
    actions = ["approve_reviews", "disapprove_reviews"]

    def approve_reviews(self, request, queryset):
        """Aprova as avaliações seleccionadas."""
        updated = queryset.update(is_approved=True)
        self.message_user(request, _(f"{updated} avaliação(ões) aprovada(s)."))

    approve_reviews.short_description = _("Aprovar avaliações seleccionadas")

    def disapprove_reviews(self, request, queryset):
        """Rejeita as avaliações seleccionadas."""
        updated = queryset.update(is_approved=False)
        self.message_user(request, _(f"{updated} avaliação(ões) rejeitada(s)."))

    disapprove_reviews.short_description = _("Rejeitar avaliações seleccionadas")


# ── Favorito ───────────────────────────────────────────────────────────────

@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    """Admin simples de favoritos."""

    list_display = ["student", "course", "created_at"]
    search_fields = ["student__full_name", "course__title"]
    date_hierarchy = "created_at"


# ── Anotação ───────────────────────────────────────────────────────────────

@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    """Admin de anotações."""

    list_display = ["student", "lesson", "created_at", "truncated_content"]
    search_fields = ["student__full_name", "lesson__title", "content"]
    date_hierarchy = "created_at"

    def truncated_content(self, obj: Note) -> str:
        """Mostra apenas o início do conteúdo na listagem."""
        return obj.content[:75] + "..." if len(obj.content) > 75 else obj.content

    truncated_content.short_description = _("Conteúdo")


# ── Módulo ─────────────────────────────────────────────────────────────────

@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    """Admin de módulos com inline de aulas."""

    list_display = ["title", "course", "order", "is_free", "lesson_count"]
    list_filter = ["is_free", "course"]
    search_fields = ["title", "course__title"]
    prepopulated_fields = {"slug": ("title",)}
    inlines = [LessonInline]

    def lesson_count(self, obj: Module) -> int:
        """Número de aulas no módulo."""
        return obj.lessons.count()

    lesson_count.short_description = _("Aulas")


# ── Aula ───────────────────────────────────────────────────────────────────

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    """Admin de aulas."""

    list_display = [
        "title",
        "module",
        "lesson_type",
        "order",
        "is_published",
        "is_free",
        "estimated_duration",
    ]
    list_filter = ["lesson_type", "is_published", "is_free"]
    search_fields = ["title", "slug", "module__title"]
    prepopulated_fields = {"slug": ("title",)}
    list_editable = ["order", "is_published", "is_free"]
