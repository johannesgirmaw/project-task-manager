"""
Task serializers: read and write.
"""
from rest_framework import serializers
from .models import Task


class TaskReadSerializer(serializers.ModelSerializer):
    """Read representation of a task."""

    class Meta:
        model = Task
        fields = [
            "id",
            "title",
            "description",
            "status",
            "due_date",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class TaskWriteSerializer(serializers.ModelSerializer):
    """Create/update payload; owner set in view."""

    class Meta:
        model = Task
        fields = ["title", "description", "status", "due_date"]
