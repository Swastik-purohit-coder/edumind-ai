"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path
from typing import List

from dotenv import load_dotenv
from pydantic import BaseModel, Field

BACKEND_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_ROOT / ".env")


def normalize_database_url(raw_url: str | None) -> str | None:
    """Normalize PostgreSQL URLs (including Neon) for SQLAlchemy + psycopg v3."""
    if not raw_url:
        return None
    cleaned = raw_url.strip()
    if not cleaned:
        return None
    if cleaned.startswith("postgres://"):
        return "postgresql+psycopg://" + cleaned[len("postgres://") :]
    if cleaned.startswith("postgresql://") and "+psycopg" not in cleaned:
        return "postgresql+psycopg://" + cleaned[len("postgresql://") :]
    return cleaned


def parse_cors_origins(raw_origins: str | None) -> List[str]:
    """Parse comma-separated CORS origins, stripping trailing slashes and wildcards."""
    if not raw_origins:
        return []
    cleaned: List[str] = []
    for origin in raw_origins.split(","):
        normalized = origin.strip().rstrip("/")
        if normalized and normalized != "*":
            cleaned.append(normalized)
    return cleaned


class Settings(BaseModel):
    app_name: str = Field(default="EduMind AI Backend")
    app_env: str = Field(default="development")
    api_v1_prefix: str = Field(default="/api/v1")

    database_url: str | None = Field(default=None)

    jwt_secret_key: str | None = Field(default=None)
    jwt_algorithm: str = Field(default="HS256")
    access_token_expire_minutes: int = Field(default=60, ge=1)

    ml_service_url: str = Field(default="https://edumind-ai-ml-service.onrender.com")
    ml_service_timeout_seconds: float = Field(default=15.0, gt=0)

    cors_origins: List[str] = Field(default_factory=list)
    cors_origin_regex: str | None = Field(default=None)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Load and cache application settings from environment variables."""
    raw_origins = os.getenv("FRONTEND_ORIGINS") or os.getenv(
        "CORS_ORIGINS", "http://localhost:3000"
    )
    return Settings(
        app_name=os.getenv("APP_NAME", "EduMind AI Backend"),
        app_env=os.getenv("APP_ENV", "development"),
        database_url=normalize_database_url(os.getenv("DATABASE_URL")),
        jwt_secret_key=os.getenv("JWT_SECRET_KEY") or None,
        jwt_algorithm=os.getenv("JWT_ALGORITHM", "HS256"),
        access_token_expire_minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")),
        ml_service_url=os.getenv(
            "ML_SERVICE_URL", "https://edumind-ai-ml-service.onrender.com"
        ).rstrip("/"),
        ml_service_timeout_seconds=float(
            os.getenv("ML_SERVICE_TIMEOUT_SECONDS", "15.0")
        ),
        cors_origins=parse_cors_origins(raw_origins),
        cors_origin_regex=os.getenv("CORS_ORIGIN_REGEX") or None,
    )


def clear_settings_cache() -> None:
    """Clear cached settings (for unit tests)."""
    get_settings.cache_clear()
