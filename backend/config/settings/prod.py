"""
Production settings.
"""
import os
from .base import *  # noqa: F401, F403

DEBUG = os.environ.get("DEBUG", "false").lower() == "true"
ALLOWED_HOSTS = os.environ.get("ALLOWED_HOSTS", "").split(",") or ["*"]

CORS_ALLOWED_ORIGINS = os.environ.get("CORS_ORIGINS", "").split(",")
CSRF_TRUSTED_ORIGINS = os.environ.get("CSRF_TRUSTED_ORIGINS", "").split(",")
