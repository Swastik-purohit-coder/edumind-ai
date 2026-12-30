"""FastAPI application entrypoint for the EduMind AI main backend."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.db.session import check_database_health
from app.routers import auth, predictions, students

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Log startup configuration status without assuming DB connectivity."""
    settings = get_settings()
    db_status, _ = check_database_health()
    logger.info(
        "Starting %s (env=%s, database=%s, ml_service=%s)",
        settings.app_name,
        settings.app_env,
        db_status,
        settings.ml_service_url,
    )
    yield


def create_app() -> FastAPI:
    settings = get_settings()

    fastapi_app = FastAPI(
        title=settings.app_name,
        description="Main application backend for EduMind AI",
        version="0.1.0",
        lifespan=lifespan,
    )

    if settings.cors_origins or settings.cors_origin_regex:
        fastapi_app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_origin_regex=settings.cors_origin_regex,
            allow_credentials=True,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            allow_headers=[
                "Authorization",
                "Content-Type",
                "Accept",
                "Origin",
                "X-Requested-With",
            ],
        )

    @fastapi_app.get("/health", tags=["Health"])
    def health_check():
        db_status, is_db_ok = check_database_health()
        return {
            "status": "healthy" if is_db_ok else "degraded",
            "service": settings.app_name,
            "environment": settings.app_env,
            "database": db_status,
        }

    fastapi_app.include_router(auth.router, prefix=settings.api_v1_prefix)
    fastapi_app.include_router(students.router, prefix=settings.api_v1_prefix)
    fastapi_app.include_router(predictions.router, prefix=settings.api_v1_prefix)

    return fastapi_app


app = create_app()
