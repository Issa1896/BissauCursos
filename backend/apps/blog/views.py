from django.utils.decorators import method_decorator
from django.utils.translation import gettext_lazy as _
from django.views.decorators.cache import cache_page
from django.views.decorators.vary import vary_on_headers
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import Post, PostCategory, PostComment
from .serializers import (
    PostCategorySerializer,
    PostCommentCreateSerializer,
    PostCommentSerializer,
    PostDetailSerializer,
    PostListSerializer,
)


class PostCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet apenas leitura para categorias de posts."""

    queryset = PostCategory.objects.all()
    serializer_class = PostCategorySerializer
    lookup_field = "slug"
    permission_classes = [AllowAny]

    @method_decorator(cache_page(60 * 30))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @method_decorator(cache_page(60 * 30))
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)


class PostViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet de posts do blog.
    - List: público com filtros (categoria, tag, pesquisa, data)
    - Detail: público com incremento de view_count
    """

    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["category__slug", "is_featured", "author"]
    search_fields = ["title", "content", "excerpt", "tags__name", "seo_keywords"]
    ordering_fields = ["published_at", "view_count", "title", "estimated_reading_time"]
    ordering = ["-published_at"]

    def get_serializer_class(self):
        if self.action == "list":
            return PostListSerializer
        return PostDetailSerializer

    def get_queryset(self):
        queryset = Post.objects.select_related("author", "category").prefetch_related("tags")
        if self.action == "list":
            tag = self.request.query_params.get("tag")
            queryset = queryset.filter(is_published=True)
            if tag:
                queryset = queryset.filter(tags__slug=tag)
            return queryset
        if self.action == "retrieve":
            return queryset
        return queryset

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.increment_view_count()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @method_decorator(cache_page(60 * 15))
    @method_decorator(vary_on_headers("Authorization"))
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)


class PostCommentViewSet(viewsets.ModelViewSet):
    """
    ViewSet de comentários de posts.
    - List: comentários aprovados de um post
    - Create: utilizadores autenticados
    """

    serializer_class = PostCommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_class(self):
        if self.action == "create":
            return PostCommentCreateSerializer
        return PostCommentSerializer

    def get_queryset(self):
        queryset = PostComment.objects.select_related("user", "post").filter(is_approved=True)
        post_id = self.request.query_params.get("post")
        if post_id:
            queryset = queryset.filter(post_id=post_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FeaturedPostsView(viewsets.ViewSet):
    """ViewSet personalizado para posts destacados."""

    permission_classes = [AllowAny]

    def list(self, request):
        posts = Post.objects.filter(is_published=True, is_featured=True).select_related(
            "author", "category"
        )[:6]
        serializer = PostListSerializer(posts, many=True, context={"request": request})
        return Response(serializer.data)
