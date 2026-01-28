"""
Base serializers and auth serializers.
"""
from django.contrib.auth import password_validation
from rest_framework import serializers
from .models import User


class BaseReadSerializer(serializers.ModelSerializer):
    """Base for read-only representation."""

    pass


class BaseWriteSerializer(serializers.ModelSerializer):
    """Base for create/update; override as needed per resource."""

    pass


class UserSerializer(serializers.ModelSerializer):
    """Minimal user representation for auth responses."""

    class Meta:
        model = User
        fields = ["id", "username", "email"]
        read_only_fields = ["id", "username", "email"]


class LoginSerializer(serializers.Serializer):
    """Login request."""

    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class RegisterSerializer(serializers.ModelSerializer):
    """Registration request."""

    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )
        return user


class PasswordChangeSerializer(serializers.Serializer):
    """Change password request for authenticated user."""

    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True)

    def validate_old_password(self, value: str) -> str:
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate_new_password(self, value: str) -> str:
        user = self.context["request"].user
        password_validation.validate_password(password=value, user=user)
        return value
