from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .models import Post, PostCategory, PostComment

User = get_user_model()


class PostModelTest(TestCase):
    """Testes do modelo Post."""

    def setUp(self):
        self.user = User.objects.create_user(
            email="teacher@test.com", password="testpass123", is_teacher=True
        )
        self.category = PostCategory.objects.create(
            name="Tutorial", slug="tutorial"
        )
        self.post = Post.objects.create(
            title="Test Post",
            slug="test-post",
            content="Content here",
            author=self.user,
            category=self.category,
            is_published=True,
        )

    def test_post_creation(self):
        self.assertEqual(Post.objects.count(), 1)
        self.assertEqual(str(self.post), "Test Post")

    def test_increment_view_count(self):
        self.post.increment_view_count()
        self.post.refresh_from_db()
        self.assertEqual(self.post.view_count, 1)

    def test_slug_auto_generated(self):
        post = Post.objects.create(title="New Post", content="Content", author=self.user)
        self.assertEqual(post.slug, "new-post")


class PostAPITest(TestCase):
    """Testes da API de posts."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="teacher@test.com", password="testpass123", is_teacher=True
        )
        self.category = PostCategory.objects.create(name="News", slug="news")
        self.post = Post.objects.create(
            title="API Test Post",
            slug="api-test-post",
            content="Content",
            author=self.user,
            category=self.category,
            is_published=True,
        )

    def test_list_posts(self):
        url = reverse("blog:post-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)

    def test_retrieve_post(self):
        url = reverse("blog:post-detail", kwargs={"pk": self.post.pk})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], "API Test Post")


class PostCommentTest(TestCase):
    """Testes de comentários."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="user@test.com", password="testpass123"
        )
        self.post = Post.objects.create(
            title="Commentable Post",
            slug="commentable-post",
            content="Content",
            author=self.user,
            is_published=True,
        )

    def test_create_comment_authenticated(self):
        self.client.force_authenticate(user=self.user)
        url = reverse("blog:post-comment-list")
        data = {"post": self.post.id, "content": "Great post!"}
        response = self.client.post(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PostComment.objects.count(), 1)
