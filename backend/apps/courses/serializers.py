from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers
from taggit.serializers import TagListSerializerField, TaggitSerializer

from .models import (
    Category,
    Course,
    Enrollment,
    Favorite,
    Lesson,
    LessonProgress,
    Module,
    Note,
    Review,
)

User = get_user_model()


# ── Utilizador ─────────────────────────────────────────────────────────────

class TeacherSerializer(serializers.ModelSerializer):
    """Serializer leve para representação do professor."""

    class Meta:
        model = User
        fields = ["id", "full_name", "avatar", "bio"]


# ── Categoria ──────────────────────────────────────────────────────────────

class CategorySerializer(serializers.ModelSerializer):
    """Serializer de categoria com filhos recursivos (MPTT)."""

    children = serializers.SerializerMethodField()
    course_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "icon",
            "image",
            "color",
            "is_active",
            "order",
            "parent",
            "children",
            "course_count",
            "created_at",
        ]
        read_only_fields = ["slug", "created_at"]

    def get_children(self, obj: Category) -> list:
        """Retorna subcategorias activas recursivamente."""
        children = obj.get_children().filter(is_active=True)
        if children.exists():
            return CategorySerializer(children, many=True, context=self.context).data
        return []

    def get_course_count(self, obj: Category) -> int:
        """Número de cursos publicados nesta categoria."""
        return obj.courses.filter(is_published=True).count()


# ── Aulas ──────────────────────────────────────────────────────────────────

class LessonSerializer(serializers.ModelSerializer):
    """Serializer completo de aula."""

    class Meta:
        model = Lesson
        fields = "__all__"
        read_only_fields = ["slug", "created_at", "updated_at"]


class LessonListSerializer(serializers.ModelSerializer):
    """Serializer leve de aula para listagem em módulo."""

    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "slug",
            "lesson_type",
            "order",
            "is_free",
            "is_published",
            "video_duration",
            "estimated_duration",
            "created_at",
        ]


# ── Módulo ─────────────────────────────────────────────────────────────────

class ModuleSerializer(serializers.ModelSerializer):
    """Serializer de módulo com aulas aninhadas."""

    lessons = LessonListSerializer(many=True, read_only=True)
    lesson_count = serializers.SerializerMethodField()

    class Meta:
        model = Module
        fields = [
            "id",
            "course",
            "title",
            "slug",
            "description",
            "order",
            "is_free",
            "estimated_duration",
            "lesson_count",
            "lessons",
            "created_at",
        ]
        read_only_fields = ["slug", "created_at", "updated_at"]

    def get_lesson_count(self, obj: Module) -> int:
        """Número de aulas publicadas no módulo."""
        return obj.lessons.filter(is_published=True).count()


# ── Curso ──────────────────────────────────────────────────────────────────

class CourseListSerializer(serializers.ModelSerializer):
    """Serializer leve para listagem de cursos."""

    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    teacher_name = serializers.CharField(source="teacher.full_name", read_only=True)
    teacher_avatar = serializers.CharField(source="teacher.avatar", read_only=True)
    tags = TagListSerializerField(read_only=True)
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    has_discount = serializers.BooleanField(read_only=True)

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "subtitle",
            "short_description",
            "thumbnail",
            "category_name",
            "category_slug",
            "teacher_name",
            "teacher_avatar",
            "price_monthly",
            "price_lifetime",
            "promotional_price",
            "effective_price",
            "has_discount",
            "is_free",
            "level",
            "language",
            "duration_hours",
            "total_lessons",
            "total_modules",
            "average_rating",
            "total_enrollments",
            "total_reviews",
            "is_featured",
            "is_popular",
            "has_certificate",
            "tags",
            "created_at",
        ]


class CourseDetailSerializer(serializers.ModelSerializer):
    """Serializer completo de curso com módulos, aulas e professor."""

    category = CategorySerializer(read_only=True)
    teacher = TeacherSerializer(read_only=True)
    modules = ModuleSerializer(many=True, read_only=True)
    tags = TagListSerializerField(read_only=True)
    effective_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )
    has_discount = serializers.BooleanField(read_only=True)

    class Meta:
        model = Course
        fields = "__all__"
        read_only_fields = [
            "slug",
            "average_rating",
            "total_enrollments",
            "total_reviews",
            "created_at",
            "updated_at",
        ]


class CourseWriteSerializer(TaggitSerializer, serializers.ModelSerializer):
    """Serializer para criação/edição de cursos."""

    tags = TagListSerializerField(required=False)

    class Meta:
        model = Course
        fields = [
            "title",
            "subtitle",
            "description",
            "short_description",
            "category",
            "teacher",
            "price_monthly",
            "price_lifetime",
            "promotional_price",
            "is_free",
            "has_certificate",
            "thumbnail",
            "video_intro",
            "level",
            "language",
            "duration_hours",
            "requirements",
            "what_you_learn",
            "target_audience",
            "is_published",
            "is_featured",
            "is_popular",
            "tags",
            "seo_title",
            "seo_description",
            "seo_keywords",
        ]

    def validate_teacher(self, value: User) -> User:
        """Garante que o utilizador seleccionado é professor."""
        if not value.is_teacher:
            raise serializers.ValidationError(
                _("O utilizador seleccionado não é professor.")
            )
        return value


# ── Inscrição ──────────────────────────────────────────────────────────────

class EnrollmentSerializer(serializers.ModelSerializer):
    """Serializer de inscrição com dados do curso e estudante."""

    course_title = serializers.CharField(source="course.title", read_only=True)
    course_slug = serializers.CharField(source="course.slug", read_only=True)
    course_thumbnail = serializers.CharField(source="course.thumbnail", read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "student",
            "student_name",
            "course",
            "course_title",
            "course_slug",
            "course_thumbnail",
            "enrolled_at",
            "completed_at",
            "is_completed",
            "progress_percentage",
            "last_accessed",
            "certificate_generated",
        ]
        read_only_fields = [
            "enrolled_at",
            "completed_at",
            "is_completed",
            "progress_percentage",
            "last_accessed",
            "certificate_generated",
        ]


class EnrollmentCreateSerializer(serializers.ModelSerializer):
    """Serializer para criar uma nova inscrição."""

    class Meta:
        model = Enrollment
        fields = ["course"]

    def validate(self, attrs: dict) -> dict:
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            course = attrs["course"]
            if Enrollment.objects.filter(student=request.user, course=course).exists():
                raise serializers.ValidationError(
                    _("Já está inscrito neste curso.")
                )
            attrs["student"] = request.user
        return attrs


# ── Progresso da Aula ──────────────────────────────────────────────────────

class LessonProgressSerializer(serializers.ModelSerializer):
    """Serializer do progresso de aula."""

    lesson_title = serializers.CharField(source="lesson.title", read_only=True)
    lesson_slug = serializers.CharField(source="lesson.slug", read_only=True)

    class Meta:
        model = LessonProgress
        fields = [
            "id",
            "enrollment",
            "lesson",
            "lesson_title",
            "lesson_slug",
            "completed",
            "completed_at",
            "time_watched",
            "attempts",
            "score",
            "last_position",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["completed_at", "created_at", "updated_at"]


class MarkLessonCompleteSerializer(serializers.Serializer):
    """Serializer para marcar aula como concluída."""

    lesson_id = serializers.IntegerField(required=True)
    time_watched = serializers.IntegerField(default=0)
    score = serializers.DecimalField(
        max_digits=5, decimal_places=2, required=False, allow_null=True
    )


# ── Avaliação ──────────────────────────────────────────────────────────────

class ReviewSerializer(serializers.ModelSerializer):
    """Serializer de avaliação de curso."""

    student_name = serializers.CharField(source="student.full_name", read_only=True)
    student_avatar = serializers.CharField(source="student.avatar", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id",
            "student",
            "student_name",
            "student_avatar",
            "course",
            "rating",
            "comment",
            "is_approved",
            "created_at",
        ]
        read_only_fields = ["is_approved", "created_at"]

    def validate_rating(self, value: int) -> int:
        """Valida que a avaliação está entre 1 e 5."""
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                _("A avaliação deve estar entre 1 e 5.")
            )
        return value


# ── Favorito ───────────────────────────────────────────────────────────────

class FavoriteSerializer(serializers.ModelSerializer):
    """Serializer de favorito."""

    course_title = serializers.CharField(source="course.title", read_only=True)
    course_slug = serializers.CharField(source="course.slug", read_only=True)
    course_thumbnail = serializers.CharField(source="course.thumbnail", read_only=True)

    class Meta:
        model = Favorite
        fields = [
            "id",
            "student",
            "course",
            "course_title",
            "course_slug",
            "course_thumbnail",
            "created_at",
        ]
        read_only_fields = ["created_at"]


# ── Anotação ───────────────────────────────────────────────────────────────

class NoteSerializer(serializers.ModelSerializer):
    """Serializer de anotação de aula."""

    lesson_title = serializers.CharField(source="lesson.title", read_only=True)
    lesson_slug = serializers.CharField(source="lesson.slug", read_only=True)
    course_title = serializers.SerializerMethodField()

    class Meta:
        model = Note
        fields = [
            "id",
            "student",
            "lesson",
            "lesson_title",
            "lesson_slug",
            "course_title",
            "content",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]

    def get_course_title(self, obj: Note) -> str:
        """Retorna o título do curso ao qual a aula pertence."""
        return obj.lesson.module.course.title if obj.lesson.module.course else ""
