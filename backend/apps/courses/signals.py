from django.db.models import Avg, Count
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import Course, Enrollment, Lesson, Review


@receiver(post_save, sender=Enrollment)
def update_enrollment_stats(sender, instance: Enrollment, created: bool, **kwargs):
    """
    Atualiza o total de inscrições do curso quando uma nova inscrição é criada.
    """
    if created:
        course = instance.course
        course.total_enrollments = Enrollment.objects.filter(course=course).count()
        course.save(update_fields=["total_enrollments"])

        if instance.student:
            instance.student.add_xp(10)


@receiver(post_save, sender=Review)
def update_review_stats_on_save(sender, instance: Review, created: bool, **kwargs):
    """
    Recalcula a avaliação média do curso quando uma avaliação é criada/actualizada.
    """
    course = instance.course
    _recalculate_course_rating(course)


@receiver(post_delete, sender=Review)
def update_review_stats_on_delete(sender, instance: Review, **kwargs):
    """
    Recalcula a avaliação média do curso quando uma avaliação é removida.
    """
    course = instance.course
    _recalculate_course_rating(course)


def _recalculate_course_rating(course: Course) -> None:
    """
    Recalcula a avaliação média e o total de avaliações do curso.
    """
    stats = Review.objects.filter(course=course, is_approved=True).aggregate(
        avg_rating=Avg("rating"),
        total=Count("id"),
    )
    course.average_rating = stats["avg_rating"] or 0
    course.total_reviews = stats["total"]
    course.save(update_fields=["average_rating", "total_reviews"])


@receiver(post_save, sender=Lesson)
def update_course_lesson_count(sender, instance: Lesson, created: bool, **kwargs):
    """
    Actualiza a contagem total de aulas do curso quando uma aula é criada.
    """
    if created:
        course = instance.module.course
        course.total_lessons = Lesson.objects.filter(
            module__course=course, is_published=True
        ).count()
        course.save(update_fields=["total_lessons"])
