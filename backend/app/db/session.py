"""SQLAlchemy engine, session management, and database health check."""

from __future__ import annotations

import logging
from typing import Generator, Tuple

from fastapi import HTTPException, status
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None


def get_engine() -> Engine | None:
    """Return a lazily-created SQLAlchemy Engine, or None if DATABASE_URL is unset."""
    global _engine, _session_factory
    if _engine is not None:
        return _engine

    database_url = get_settings().database_url
    if not database_url:
        return None

    _engine = create_engine(
        database_url,
        pool_pre_ping=True,
        pool_recycle=300,
    )
    _session_factory = sessionmaker(
        bind=_engine,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
    )
    return _engine


def get_session_factory() -> sessionmaker[Session] | None:
    """Return the configured sessionmaker, initializing the engine if needed."""
    if _session_factory is None:
        get_engine()
    return _session_factory


def reset_db_engine() -> None:
    """Dispose and reset cached engine/sessionmaker (intended for tests)."""
    global _engine, _session_factory
    if _engine is not None:
        _engine.dispose()
    _engine = None
    _session_factory = None


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a SQLAlchemy session."""
    factory = get_session_factory()
    if factory is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is not configured.",
        )
    db = factory()
    try:
        yield db
    finally:
        db.close()


def check_database_health() -> Tuple[str, bool]:
    """Probe database connectivity without raising or leaking connection strings.

    Returns:
        Tuple of (status_label, is_healthy).
    """
    engine = get_engine()
    if engine is None:
        return "not_configured", False

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return "connected", True
    except SQLAlchemyError as exc:
        logger.warning("Database health check failed: %s", type(exc).__name__)
        return "unavailable", False
