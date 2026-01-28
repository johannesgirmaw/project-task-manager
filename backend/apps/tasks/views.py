"""
Task ViewSet: CRUD scoped to request.user.
"""
from django.db.models import Q
from rest_framework import status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

from apps.core.views import BaseViewSet
from .models import STATUS_CHOICES, Task
from .serializers import TaskReadSerializer, TaskWriteSerializer


class TaskPagination(PageNumberPagination):
    """Simple page-number pagination with a default of 10 items per page."""

    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100


class TaskViewSet(BaseViewSet):
    """CRUD for tasks; get_queryset restricts to owner=request.user."""

    pagination_class = TaskPagination

    def get_queryset(self):
        qs = Task.objects.filter(owner=self.request.user)

        params = self.request.query_params

        # Text search: title + description.
        search = (params.get("search") or "").strip()
        if search:
            qs = qs.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        # Status filter.
        status_value = params.get("status") or ""
        valid_statuses = {choice[0] for choice in STATUS_CHOICES}
        if status_value and status_value in valid_statuses:
            qs = qs.filter(status=status_value)

        # Due date range filters: inclusive [from, to].
        due_from = params.get("due_date_from") or None
        due_to = params.get("due_date_to") or None
        if due_from:
            qs = qs.filter(due_date__gte=due_from)
        if due_to:
            qs = qs.filter(due_date__lte=due_to)

        return qs

    def get_serializer_class(self):
        if self.action in ("list", "retrieve"):
            return TaskReadSerializer
        return TaskWriteSerializer

    def create(self, request, *args, **kwargs):
        ser = TaskWriteSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        task = ser.save(owner=request.user)
        return Response(
            TaskReadSerializer(task).data,
            status=status.HTTP_201_CREATED,
        )

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        ser = TaskWriteSerializer(instance, data=request.data, partial=partial)
        ser.is_valid(raise_exception=True)
        task = ser.save()
        return Response(TaskReadSerializer(task).data)

    def partial_update(self, request, *args, **kwargs):
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)
