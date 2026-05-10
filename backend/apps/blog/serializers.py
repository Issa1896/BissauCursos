from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers
from taggit.serializers import TagListSerializerField, TaggitSerializer

from .models import Post, PostCategory, PostComment

User = get_user_model()


class AuthorSerializer(serializers.ModelSerializer):
    """Serializer leve para representação do autor."""

    class Meta:
        model = User
        fields = ["id", "full_name", "avatar", "bio"]


class PostCategorySerializer(serializers.ModelSerializer):
    """Serializer de categoria de post."""

    post_count = serializers.SerializerMethodField()

    class Meta:
        model = PostCategory
        fields = ["id", "name", "slug", "description", "color", "order", "post_count", "created_at"]

    def get_post_count(self, obj: PostCategory) -> int:
        """Número de posts publicados na categoria."""
        return obj.posts.filter(is_published=True).count()


class PostCommentSerializer(serializers.ModelSerializer):
    """Serializer de comentário com dados do utilizador."""

    user_name = serializers.CharField(source="user.full_name", read_only=True)
    user_avatar = serializers.CharField(source="user.avatar", read_only=True)
    replies = serializers.SerializerMethodField()

    class Meta:
        model = PostComment
        fields = [
            "id", "post", "user", "user_name", "user_avatar",
            "parent", "content", "is_approved", "replies", "created_at",
        ]
        read_only_fields = ["is_approved", "created_at"]

    def get_replies(self, obj: PostComment) -> list:
        """Retorna respostas aprovadas ao comentário."""
        replies = obj.replies.filter(is_approved=True)
        if replies.exists():
            return PostCommentSerializer(replies, many=True, context=self.context).data
        return []


class PostCommentCreateSerializer(serializers.ModelSerializer):
    """Serializer para criação de comentário."""

    class Meta:
        model = PostComment
        fields = ["post", "parent", "content"]

    def validate(self, attrs: dict) -> dict:
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            attrs["user"] = request.user
        return attrs

    def validate_parent(self, value: PostComment | None) -> PostComment | None:
        if value and value.parent is not None:
            raise serializers.ValidationError(_("Só é permitido um nível de aninhamento para respostas."))
        return value


class PostListSerializer(TaggitSerializer, serializers.ModelSerializer):
    """Serializer leve para listagem de posts."""

    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    author_name = serializers.CharField(source="author.full_name", read_only=True)
    author_avatar = serializers.CharField(source="author.avatar", read_only=True)
    tags = TagListSerializerField(read_only=True)

    class Meta:
        model = Post
        fields = [
            "id", "title", "slug", "excerpt", "featured_image",
            "category_name", "category_slug",
            "author_name", "author_avatar",
            "tags", "is_featured",
            "view_count", "estimated_reading_time",
            "published_at", "created_at",
        ]


class PostDetailSerializer(TaggitSerializer, serializers.ModelSerializer):
    """Serializer completo de post com conteúdo, comentários e relacionados."""

    author = AuthorSerializer(read_only=True)
    category = PostCategorySerializer(read_only=True)
    tags = TagListSerializerField(read_only=True)
    comments = serializers.SerializerMethodField()
    related_posts = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            "id", "title", "slug", "content", "excerpt",
            "author", "category",
            "featured_image",
            "tags",
            "is_published", "is_featured", "allow_comments",
            "seo_title", "seo_description", "seo_keywords",
            "view_count", "estimated_reading_time",
            "comments", "related_posts",
            "published_at", "created_at", "updated_at",
        ]
        read_only_fields = [
            "slug", "view_count", "estimated_reading_time",
            "published_at", "created_at", "updated_at",
        ]

    def get_comments(self, obj: Post) -> list:
        """Retorna comentários aprovados de topo (sem parent)."""
        if not obj.allow_comments:
            return []
        comments = obj.comments.filter(is_approved=True, parent__isnull=True)
        return PostCommentSerializer(comments, many=True, context=self.context).data

    def get_related_posts(self, obj: Post) -> list:
        """Retorna posts relacionados da mesma categoria ou tags."""
        related = Post.objects.filter(is_published=True).exclude(pk=obj.pk)
        if obj.category:
            same_category = related.filter(category=obj.category)[:3]
            if same_category.count() >= 3:
                return PostListSerializer(same_category, many=True, context=self.context).data
        related = related.filter(tags__in=obj.tags.all()).distinct()[:3]
        return PostListSerializer(related, many=True, context=self.context).data
