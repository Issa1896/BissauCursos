from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.utils.translation import gettext_lazy as _
from django.views.decorators.cache import cache_page
from django.views.decorators.vary import vary_on_headers
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.permissions import SAFE_METHODS, AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from .filters import CourseFilter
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
from .serializers import (
    CategorySerializer,
    CourseDetailSerializer,
    CourseListSerializer,
    CourseWriteSerializer,
    EnrollmentCreateSerializer,
    EnrollmentSerializer,
    FavoriteSerializer,
    LessonProgressSerializer,
    MarkLessonCompleteSerializer,
    NoteSerializer,
    ReviewSerializer,
)

User = get_user_model()


# ── Permissões ─────────────────────────────────────────────────────────────

class IsTeacherOrAdmin(permissions.BasePermission):
    """Permite apenas professores e administradores modificar."""

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_teacher or request.user.is_staff)
        )

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        if request.user.is_staff:
            return True
        if isinstance(obj, Course):
            return obj.teacher == request.user
        return obj.teacher == request.user if hasattr(obj, "teacher") else False


class IsOwnerOrAdmin(permissions.BasePermission):
    """Permite apenas o dono do recurso ou administrador."""

    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        student_field = getattr(obj, "student", None)
        if student_field:
            return student_field == request.user
        return False


class IsStudent(permissions.BasePermission):
    """Permite apenas estudantes."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_student
        )


# ── Throttles ──────────────────────────────────────────────────────────────

class EnrollThrottle(UserRateThrottle):
    rate = "10/hour"


class ReviewThrottle(UserRateThrottle):
    rate = "20/hour"


# ── Category ───────────────────────────────────────────────────────────────

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet apenas leitura para categorias.
    Endpoints públicos com cache de 30 minutos.
    """

    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    lookup_field = "slug"
    permission_classes = [AllowAny]

    @method_decorator(cache_page(60 * 30))
    @method_decorator(vary_on_headers())
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 30))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


# ── Course ─────────────────────────────────────────────────────────────────

class CourseViewSet(viewsets.ModelViewSet):
    """
    ViewSet principal de cursos.
    - List/Retrieve: público
    - Create/Update/Delete: apenas professores e administradores
    - Acções personalizadas: inscrição, progresso, avaliação, favoritos, notas
    """

    queryset = Course.objects.filter(deleted_at__isnull=True)
    filterset_class = CourseFilter
    search_fields = ["title", "subtitle", "short_description", "tags__name"]
    ordering_fields = [
        "created_at",
        "price_lifetime",
        "average_rating",
        "total_enrollments",
        "title",
    ]
    ordering = ["-created_at"]

    def get_serializer_class(self):
        if self.action == "list":
            return CourseListSerializer
        if self.action in ("create", "update", "partial_update"):
            return CourseWriteSerializer
        return CourseDetailSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [permissions.IsAuthenticated(), IsTeacherOrAdmin()]
        return [AllowAny()]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.action == "list":
            return queryset.filter(is_published=True).select_related(
                "category", "teacher"
            )
        if self.action == "retrieve":
            return queryset.select_related("category", "teacher").prefetch_related(
                "modules__lessons"
            )
        return queryset

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)

    @method_decorator(cache_page(60 * 15))
    @method_decorator(vary_on_headers("Authorization"))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 15))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    # ── Acções Personalizadas ──────────────────────────────────────────────

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAuthenticated, IsStudent],
        throttle_classes=[EnrollThrottle],
    )
    def enroll(self, request, pk=None):
        """
        Inscreve o estudante autenticado no curso.
        Taxa limite: 10 inscrições por hora.
        """
        course = self.get_object()

        if Enrollment.objects.filter(student=request.user, course=course).exists():
            return Response(
                {"detail": _("Já está inscrito neste curso.")},
                status=status.HTTP_409_CONFLICT,
            )

        serializer = EnrollmentCreateSerializer(
            data={"course": course.id},
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        enrollment = serializer.save()

        output = EnrollmentSerializer(enrollment).data
        return Response(output, status=status.HTTP_201_CREATED)

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAuthenticated],
    )
    def mark_lesson_complete(self, request, pk=None):
        """
        Marca uma aula como concluída para o estudante autenticado.
        Recalcula a percentagem de progresso do curso.
        """
        course = self.get_object()
        serializer = MarkLessonCompleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        lesson_id = serializer.validated_data["lesson_id"]

        try:
            lesson = Lesson.objects.get(id=lesson_id, module__course=course)
        except Lesson.DoesNotExist:
            raise NotFound(_("Aula não encontrada neste curso."))

        enrollment = Enrollment.objects.filter(
            student=request.user, course=course
        ).first()

        if not enrollment:
            raise NotFound(_("Inscrição não encontrada. Inscreva-se primeiro."))

        progress, created = LessonProgress.objects.update_or_create(
            enrollment=enrollment,
            lesson=lesson,
            defaults={
                "completed": True,
                "completed_at": timezone.now(),
                "time_watched": serializer.validated_data.get("time_watched", 0),
                "score": serializer.validated_data.get("score"),
            },
        )

        self._update_course_progress(enrollment, course)

        if enrollment.progress_percentage >= Decimal("100.00"):
            enrollment.is_completed = True
            enrollment.completed_at = timezone.now()
            enrollment.save(update_fields=["is_completed", "completed_at"])

            from .tasks import generate_course_certificate

            generate_course_certificate.delay(enrollment.id)

        return Response(
            LessonProgressSerializer(progress).data,
            status=status.HTTP_200_OK,
        )

    @action(
        detail=True,
        methods=["get"],
        permission_classes=[IsAuthenticated],
    )
    def get_progress(self, request, pk=None):
        """
        Retorna o progresso do estudante autenticado no curso.
        """
        course = self.get_object()

        enrollment = Enrollment.objects.filter(
            student=request.user, course=course
        ).first()

        if not enrollment:
            raise NotFound(_("Não está inscrito neste curso."))

        lesson_progress = enrollment.lesson_progress.select_related("lesson").all()

        total_lessons = Lesson.objects.filter(
            module__course=course, is_published=True
        ).count()
        completed_lessons = lesson_progress.filter(completed=True).count()

        return Response(
            {
                "enrollment": EnrollmentSerializer(enrollment).data,
                "total_lessons": total_lessons,
                "completed_lessons": completed_lessons,
                "lesson_progress": LessonProgressSerializer(
                    lesson_progress, many=True
                ).data,
            },
            status=status.HTTP_200_OK,
        )

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAuthenticated],
        throttle_classes=[ReviewThrottle],
    )
    def add_review(self, request, pk=None):
        """
        Adiciona ou actualiza uma avaliação para o curso.
        Taxa limite: 20 avaliações por hora.
        """
        course = self.get_object()

        if not Enrollment.objects.filter(
            student=request.user, course=course, is_completed=True
        ).exists():
            raise PermissionDenied(
                _("Apenas estudantes que concluíram o curso podem avaliar.")
            )

        serializer = ReviewSerializer(
            data={**request.data, "course": course.id, "student": request.user.id},
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)

        review, created = Review.objects.update_or_create(
            student=request.user,
            course=course,
            defaults={
                "rating": serializer.validated_data["rating"],
                "comment": serializer.validated_data.get("comment", ""),
            },
        )

        status_code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(ReviewSerializer(review).data, status=status_code)

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAuthenticated],
    )
    def add_favorite(self, request, pk=None):
        """
        Adiciona ou remove o curso dos favoritos do estudante.
        """
        course = self.get_object()
        favorite, created = Favorite.objects.get_or_create(
            student=request.user, course=course
        )

        if not created:
            favorite.delete()
            return Response(
                {"detail": _("Favorito removido."), "is_favorite": False},
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "detail": _("Curso adicionado aos favoritos."),
                "is_favorite": True,
                "favorite": FavoriteSerializer(favorite).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[IsAuthenticated],
    )
    def add_note(self, request, pk=None):
        """
        Adiciona uma anotação a uma aula do curso.
        """
        course = self.get_object()
        lesson_id = request.data.get("lesson_id")
        content = request.data.get("content", "")

        if not lesson_id or not content:
            raise ValidationError(
                {"detail": _("lesson_id e content são obrigatórios.")}
            )

        try:
            lesson = Lesson.objects.get(id=lesson_id, module__course=course)
        except Lesson.DoesNotExist:
            raise NotFound(_("Aula não encontrada neste curso."))

        note = Note.objects.create(
            student=request.user,
            lesson=lesson,
            content=content,
        )

        return Response(NoteSerializer(note).data, status=status.HTTP_201_CREATED)

    # ── Métodos Auxiliares ─────────────────────────────────────────────────

    def _update_course_progress(self, enrollment: Enrollment, course: Course) -> None:
        """
        Recalcula a percentagem de progresso do estudante no curso.
        """
        total_lessons = Lesson.objects.filter(
            module__course=course, is_published=True
        ).count()

        if total_lessons == 0:
            enrollment.progress_percentage = Decimal("0.00")
        else:
            completed = enrollment.lesson_progress.filter(completed=True).count()
            percentage = (completed / total_lessons) * 100
            enrollment.progress_percentage = Decimal(str(round(percentage, 2)))

        enrollment.save(
            update_fields=["progress_percentage"],
        )


# ── Enrollment ─────────────────────────────────────────────────────────────

class EnrollmentViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet de inscrições do utilizador autenticado.
    Apenas listagem e detalhe.
    """

    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(student=self.request.user).select_related(
            "course", "student"
        )


# ── Review ─────────────────────────────────────────────────────────────────

class ReviewViewSet(viewsets.ModelViewSet):
    """
    ViewSet de avaliações.
    - List: avaliações do utilizador ou de um curso específico
    - Create/Update/Delete: apenas o próprio estudante
    """

    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Review.objects.select_related("student", "course")
        course_id = self.request.query_params.get("course")
        if course_id:
            queryset = queryset.filter(course_id=course_id, is_approved=True)
        else:
            queryset = queryset.filter(student=self.request.user)
        return queryset

    def get_object(self):
        obj = super().get_object()
        if obj.student != self.request.user and not self.request.user.is_staff:
            raise PermissionDenied(_("Não tem permissão para modificar esta avaliação."))
        return obj

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)


# ── Favorite ───────────────────────────────────────────────────────────────

class FavoriteViewSet(viewsets.ModelViewSet):
    """
    ViewSet de favoritos do utilizador autenticado.
    """

    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(student=self.request.user).select_related(
            "course"
        )

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)


# ── Note ───────────────────────────────────────────────────────────────────

class NoteViewSet(viewsets.ModelViewSet):
    """
    ViewSet de anotações do utilizador autenticado.
    - Filtro opcional por aula (?lesson_id=X)
    """

    serializer_class = NoteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Note.objects.filter(student=self.request.user).select_related(
            "lesson__module__course"
        )
        lesson_id = self.request.query_params.get("lesson_id")
        if lesson_id:
            queryset = queryset.filter(lesson_id=lesson_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)
