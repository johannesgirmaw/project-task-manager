"""
Tasks app tests: user sees only own tasks.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.core.models import User
from .models import Task


class TaskViewSetQuerysetTest(TestCase):
    """User sees only their own tasks."""

    def setUp(self):
        self.client = APIClient()
        self.user_a = User.objects.create_user(username="usera", password="pass")
        self.user_b = User.objects.create_user(username="userb", password="pass")
        self.task_a = Task.objects.create(
            owner=self.user_a, title="Task A", description="", status="pending"
        )
        self.task_b = Task.objects.create(
            owner=self.user_b, title="Task B", description="", status="pending"
        )

    def test_list_returns_only_own_tasks(self):
        self.client.force_authenticate(user=self.user_a)
        url = reverse("task-list")
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        results = data.get("results", data) if isinstance(data, dict) else data
        ids = [str(t["id"]) for t in results]
        self.assertIn(str(self.task_a.id), ids)
        self.assertNotIn(str(self.task_b.id), ids)

    def test_retrieve_other_users_task_returns_404(self):
        self.client.force_authenticate(user=self.user_a)
        url = reverse("task-detail", kwargs={"pk": self.task_b.id})
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)

    def test_create_sets_owner(self):
        self.client.force_authenticate(user=self.user_a)
        url = reverse("task-list")
        resp = self.client.post(
            url,
            {"title": "New", "description": "Desc", "status": "pending"},
            format="json",
        )
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        data = resp.json()
        self.assertEqual(data["title"], "New")
        created = Task.objects.get(id=data["id"])
        self.assertEqual(created.owner_id, self.user_a.id)
