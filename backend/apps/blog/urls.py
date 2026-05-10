from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"categories", views.PostCategoryViewSet, basename="post-category")
router.register(r"posts", views.PostViewSet, basename="post")
router.register(r"comments", views.PostCommentViewSet, basename="post-comment")
router.register(r"featured", views.FeaturedPostsView, basename="featured-posts")

app_name = "blog"

urlpatterns = [
    path("", include(router.urls)),
]
