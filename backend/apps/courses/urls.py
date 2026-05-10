from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"categories", views.CategoryViewSet, basename="category")
router.register(r"courses", views.CourseViewSet, basename="course")
router.register(r"enrollments", views.EnrollmentViewSet, basename="enrollment")
router.register(r"reviews", views.ReviewViewSet, basename="review")
router.register(r"favorites", views.FavoriteViewSet, basename="favorite")
router.register(r"notes", views.NoteViewSet, basename="note")

app_name = "courses"

urlpatterns = [
    path("", include(router.urls)),
]
