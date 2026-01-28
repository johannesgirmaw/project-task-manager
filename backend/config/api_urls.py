"""
API v1 URL patterns.
"""
from django.urls import include, path

urlpatterns = [
    path("auth/", include("apps.core.urls")),
    path("tasks/", include("apps.tasks.urls")),
]
