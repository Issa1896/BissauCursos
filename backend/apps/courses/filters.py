from django.utils.translation import gettext_lazy as _

import django_filters
from django.db.models import Q

from .models import Course, Category


class CourseFilter(django_filters.FilterSet):
    """Filtro avançado para listagem de cursos."""

    category = django_filters.ModelChoiceFilter(
        queryset=Category.objects.filter(is_active=True),
        field_name="category",
        label=_("Categoria"),
    )
    category_slug = django_filters.CharFilter(
        field_name="category__slug",
        lookup_expr="exact",
        label=_("Slug da categoria"),
    )
    level = django_filters.ChoiceFilter(
        choices=Course.Level.choices,
        label=_("Nível"),
    )
    language = django_filters.ChoiceFilter(
        choices=Course.Language.choices,
        label=_("Idioma"),
    )
    teacher = django_filters.NumberFilter(
        field_name="teacher__id",
        label=_("ID do professor"),
    )
    teacher_slug = django_filters.CharFilter(
        field_name="teacher__username",
        lookup_expr="iexact",
        label=_("Username do professor"),
    )
    min_price = django_filters.NumberFilter(
        field_name="price_lifetime",
        lookup_expr="gte",
        label=_("Preço mínimo"),
    )
    max_price = django_filters.NumberFilter(
        field_name="price_lifetime",
        lookup_expr="lte",
        label=_("Preço máximo"),
    )
    min_rating = django_filters.NumberFilter(
        field_name="average_rating",
        lookup_expr="gte",
        label=_("Avaliação mínima"),
    )
    max_rating = django_filters.NumberFilter(
        field_name="average_rating",
        lookup_expr="lte",
        label=_("Avaliação máxima"),
    )
    is_free = django_filters.BooleanFilter(label=_("Grátis"))
    is_featured = django_filters.BooleanFilter(label=_("Destacado"))
    is_popular = django_filters.BooleanFilter(label=_("Popular"))
    has_certificate = django_filters.BooleanFilter(label=_("Com certificado"))
    search = django_filters.CharFilter(method="filter_search", label=_("Pesquisar"))

    class Meta:
        model = Course
        fields = [
            "category",
            "category_slug",
            "level",
            "language",
            "teacher",
            "teacher_slug",
            "is_free",
            "is_featured",
            "is_popular",
            "has_certificate",
        ]

    def filter_search(self, queryset: Course, name: str, value: str):
        """Pesquisa por texto em múltiplos campos do curso."""
        return queryset.filter(
            Q(title__icontains=value)
            | Q(subtitle__icontains=value)
            | Q(short_description__icontains=value)
            | Q(tags__name__icontains=value)
            | Q(category__name__icontains=value)
            | Q(teacher__full_name__icontains=value)
        ).distinct()
