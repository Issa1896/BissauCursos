from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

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


# ── Fixtures ───────────────────────────────────────────────────────────────

def create_teacher(email="teacher@test.com", **kwargs):
    """Cria um utilizador professor."""
    return User.objects.create_user(
        email=email,
        password="testpass123",
        full_name="Professor Teste",
        is_teacher=True,
        is_staff=False,
        **kwargs,
    )


def create_student(email="student@test.com", **kwargs):
    """Cria um utilizador estudante."""
    return User.objects.create_user(
        email=email,
        password="testpass123",
        full_name="Estudante Teste",
        is_student=True,
        **kwargs,
    )


def create_category(**kwargs):
    """Cria uma categoria."""
    defaults = {"name": "Categoria Teste", "slug": "categoria-teste"}
    defaults.update(kwargs)
    return Category.objects.create(**defaults)


def create_course(teacher=None, category=None, **kwargs):
    """Cria um curso."""
    if teacher is None:
        teacher = create_teacher("teacher2@test.com")
    if category is None:
        category = create_category()
    defaults = {
        "title": "Curso de Kriol Básico",
        "slug": "curso-de-kriol-basico",
        "description": "<p>Descrição do curso</p>",
        "short_description": "Curso básico de Kriol",
        "teacher": teacher,
        "category": category,
        "price_lifetime": Decimal("99.90"),
        "is_published": True,
    }
    defaults.update(kwargs)
    return Course.objects.create(**defaults)


def create_module(course=None, **kwargs):
    """Cria um módulo."""
    if course is None:
        course = create_course()
    defaults = {
        "course": course,
        "title": "Módulo 1",
        "slug": "modulo-1",
        "order": 1,
    }
    defaults.update(kwargs)
    return Module.objects.create(**defaults)


def create_lesson(module=None, **kwargs):
    """Cria uma aula."""
    if module is None:
        module = create_module()
    defaults = {
        "module": module,
        "title": "Aula 1",
        "slug": "aula-1",
        "lesson_type": Lesson.LessonType.VIDEO,
        "order": 1,
        "content": "<p>Conteúdo da aula</p>",
    }
    defaults.update(kwargs)
    return Lesson.objects.create(**defaults)


# ── Model Tests ────────────────────────────────────────────────────────────

class CategoryModelTest(TestCase):
    """Testes do modelo Category."""

    def setUp(self):
        self.category = create_category()

    def test_create_category(self):
        self.assertEqual(self.category.name, "Categoria Teste")
        self.assertEqual(str(self.category), "Categoria Teste")

    def test_slug_auto_generated(self):
        cat = Category.objects.create(name="Nova Categoria")
        self.assertEqual(cat.slug, "nova-categoria")

    def test_mptt_fields(self):
        child = Category.objects.create(
            name="Subcategoria", parent=self.category
        )
        self.assertIn(child, self.category.get_children())


class CourseModelTest(TestCase):
    """Testes do modelo Course."""

    def setUp(self):
        self.teacher = create_teacher()
        self.category = create_category()
        self.course = create_course(teacher=self.teacher, category=self.category)

    def test_create_course(self):
        self.assertEqual(self.course.title, "Curso de Kriol Básico")
        self.assertEqual(str(self.course), "Curso de Kriol Básico")

    def test_effective_price_free(self):
        self.course.is_free = True
        self.assertEqual(self.course.effective_price, Decimal("0.00"))

    def test_effective_price_promotional(self):
        self.course.price_lifetime = Decimal("199.90")
        self.course.promotional_price = Decimal("99.90")
        self.assertEqual(self.course.effective_price, Decimal("99.90"))

    def test_effective_price_no_promo(self):
        self.course.price_lifetime = Decimal("199.90")
        self.course.promotional_price = None
        self.assertEqual(self.course.effective_price, Decimal("199.90"))

    def test_has_discount_true(self):
        self.course.price_lifetime = Decimal("199.90")
        self.course.promotional_price = Decimal("99.90")
        self.assertTrue(self.course.has_discount)

    def test_has_discount_false(self):
        self.course.price_lifetime = Decimal("99.90")
        self.course.promotional_price = None
        self.assertFalse(self.course.has_discount)

    def test_soft_delete(self):
        self.course.soft_delete()
        self.assertIsNotNone(self.course.deleted_at)
        self.assertFalse(self.course.is_published)

    def test_level_choices(self):
        self.assertEqual(len(Course.Level.choices), 4)

    def test_language_choices(self):
        self.assertEqual(len(Course.Language.choices), 3)


class ModuleModelTest(TestCase):
    """Testes do modelo Module."""

    def setUp(self):
        self.module = create_module()

    def test_create_module(self):
        self.assertEqual(self.module.title, "Módulo 1")
        self.assertIn(self.module.course.title, str(self.module))


class LessonModelTest(TestCase):
    """Testes do modelo Lesson."""

    def setUp(self):
        self.lesson = create_lesson()

    def test_create_lesson(self):
        self.assertEqual(self.lesson.title, "Aula 1")
        self.assertIn(self.lesson.module.title, str(self.lesson))

    def test_lesson_type_default(self):
        self.assertEqual(self.lesson.lesson_type, Lesson.LessonType.VIDEO)


class EnrollmentModelTest(TestCase):
    """Testes do modelo Enrollment."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.enrollment = Enrollment.objects.create(
            student=self.student, course=self.course
        )

    def test_create_enrollment(self):
        self.assertFalse(self.enrollment.is_completed)
        self.assertEqual(
            self.enrollment.progress_percentage, Decimal("0.00")
        )

    def test_unique_enrollment(self):
        with self.assertRaises(Exception):
            Enrollment.objects.create(
                student=self.student, course=self.course
            )


class ReviewModelTest(TestCase):
    """Testes do modelo Review."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.review = Review.objects.create(
            student=self.student,
            course=self.course,
            rating=5,
            comment="Excelente curso!",
        )

    def test_create_review(self):
        self.assertEqual(self.review.rating, 5)
        self.assertFalse(self.review.is_approved)

    def test_review_string_representation(self):
        self.assertIn("★★★★★", str(self.review))

    def test_invalid_rating(self):
        with self.assertRaises(Exception):
            Review.objects.create(
                student=self.student,
                course=self.course,
                rating=6,
            )


class FavoriteModelTest(TestCase):
    """Testes do modelo Favorite."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.favorite = Favorite.objects.create(
            student=self.student, course=self.course
        )

    def test_create_favorite(self):
        self.assertIn("♥", str(self.favorite))


class NoteModelTest(TestCase):
    """Testes do modelo Note."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.module = create_module(course=self.course)
        self.lesson = create_lesson(module=self.module)
        self.note = Note.objects.create(
            student=self.student,
            lesson=self.lesson,
            content="Resumo importante da aula.",
        )

    def test_create_note(self):
        self.assertEqual(self.note.content, "Resumo importante da aula.")


# ── API Tests ──────────────────────────────────────────────────────────────

class CourseAPITest(APITestCase):
    """Testes dos endpoints da API de cursos."""

    def setUp(self):
        self.teacher = create_teacher()
        self.student = create_student()
        self.category = create_category()
        self.course = create_course(
            teacher=self.teacher, category=self.category
        )
        self.module = create_module(course=self.course)
        self.lesson = create_lesson(module=self.module)

    def test_list_courses_unauthenticated(self):
        """Utilizador não autenticado pode listar cursos."""
        response = self.client.get(reverse("course-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_retrieve_course_unauthenticated(self):
        """Utilizador não autenticado pode ver detalhes do curso."""
        response = self.client.get(
            reverse("course-detail", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], self.course.title)

    def test_create_course_unauthorized(self):
        """Utilizador não autenticado não pode criar cursos."""
        response = self.client.post(
            reverse("course-list"),
            {"title": "Novo Curso", "description": "<p>Desc</p>"},
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_course_as_student(self):
        """Estudante não pode criar cursos."""
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-list"),
            {"title": "Novo Curso", "description": "<p>Desc</p>"},
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_course_as_teacher(self):
        """Professor pode criar cursos."""
        self.client.force_authenticate(user=self.teacher)
        response = self.client.post(
            reverse("course-list"),
            {
                "title": "Novo Curso do Professor",
                "description": "<p>Descrição completa</p>",
                "category": self.category.pk,
                "price_lifetime": "149.90",
            },
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["teacher"], self.teacher.pk)

    def test_update_course_owner(self):
        """Professor pode actualizar o próprio curso."""
        self.client.force_authenticate(user=self.teacher)
        response = self.client.patch(
            reverse("course-detail", kwargs={"pk": self.course.pk}),
            {"subtitle": "Novo subtítulo"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["subtitle"], "Novo subtítulo")

    def test_update_course_non_owner(self):
        """Outro professor não pode actualizar o curso."""
        other_teacher = create_teacher("other@test.com")
        self.client.force_authenticate(user=other_teacher)
        response = self.client.patch(
            reverse("course-detail", kwargs={"pk": self.course.pk}),
            {"subtitle": "Hackeado"},
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_enroll_requires_auth(self):
        """Inscrição requer autenticação."""
        response = self.client.post(
            reverse("course-enroll", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_enroll_as_student(self):
        """Estudante pode inscrever-se num curso."""
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-enroll", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Enrollment.objects.filter(
                student=self.student, course=self.course
            ).exists()
        )

    def test_enroll_duplicate(self):
        """Inscrição duplicada retorna conflito."""
        Enrollment.objects.create(
            student=self.student, course=self.course
        )
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-enroll", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

    def test_mark_lesson_complete(self):
        """Estudante pode marcar aula como concluída."""
        Enrollment.objects.create(
            student=self.student, course=self.course
        )
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-mark-lesson-complete", kwargs={"pk": self.course.pk}),
            {"lesson_id": self.lesson.pk, "time_watched": 120},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["completed"])

    def test_get_progress(self):
        """Estudante pode consultar progresso."""
        Enrollment.objects.create(
            student=self.student, course=self.course
        )
        self.client.force_authenticate(user=self.student)
        response = self.client.get(
            reverse("course-get-progress", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("enrollment", response.data)
        self.assertIn("lesson_progress", response.data)

    def test_add_review(self):
        """Estudante pode avaliar curso concluído."""
        Enrollment.objects.create(
            student=self.student,
            course=self.course,
            is_completed=True,
        )
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-add-review", kwargs={"pk": self.course.pk}),
            {"rating": 5, "comment": "Excelente!"},
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["rating"], 5)

    def test_add_favorite(self):
        """Estudante pode favoritar curso."""
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-add-favorite", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data["is_favorite"])

    def test_remove_favorite(self):
        """Segundo toque remove favorito."""
        Favorite.objects.create(
            student=self.student, course=self.course
        )
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-add-favorite", kwargs={"pk": self.course.pk})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data["is_favorite"])

    def test_add_note(self):
        """Estudante pode adicionar anotação."""
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("course-add-note", kwargs={"pk": self.course.pk}),
            {
                "lesson_id": self.lesson.pk,
                "content": "Lembrete importante.",
            },
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["content"], "Lembrete importante.")


class CategoryAPITest(APITestCase):
    """Testes dos endpoints de categorias."""

    def setUp(self):
        self.category = create_category()

    def test_list_categories(self):
        response = self.client.get(reverse("category-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_retrieve_category(self):
        response = self.client.get(
            reverse("category-detail", kwargs={"slug": self.category.slug})
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["name"], self.category.name)


class EnrollmentAPITest(APITestCase):
    """Testes dos endpoints de inscrições."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.enrollment = Enrollment.objects.create(
            student=self.student, course=self.course
        )

    def test_list_enrollments(self):
        """Utilizador vê apenas as próprias inscrições."""
        self.client.force_authenticate(user=self.student)
        response = self.client.get(reverse("enrollment-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_list_enrollments_unauthenticated(self):
        """Não autenticado não vê inscrições."""
        response = self.client.get(reverse("enrollment-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class ReviewAPITest(APITestCase):
    """Testes dos endpoints de avaliações."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.review = Review.objects.create(
            student=self.student,
            course=self.course,
            rating=4,
            comment="Bom curso!",
        )

    def test_create_review(self):
        """Estudante pode criar avaliação."""
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("review-list"),
            {
                "course": self.course.pk,
                "rating": 5,
                "comment": "Excelente!",
            },
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class FavoriteAPITest(APITestCase):
    """Testes dos endpoints de favoritos."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()

    def test_create_favorite(self):
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("favorite-list"),
            {"course": self.course.pk},
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


class NoteAPITest(APITestCase):
    """Testes dos endpoints de anotações."""

    def setUp(self):
        self.student = create_student()
        self.course = create_course()
        self.module = create_module(course=self.course)
        self.lesson = create_lesson(module=self.module)

    def test_create_note(self):
        self.client.force_authenticate(user=self.student)
        response = self.client.post(
            reverse("note-list"),
            {
                "lesson": self.lesson.pk,
                "content": "Minha anotação.",
            },
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["content"], "Minha anotação.")
