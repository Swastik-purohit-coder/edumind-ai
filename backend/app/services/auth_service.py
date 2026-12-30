"""Authentication business logic."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import create_access_token, hash_password, verify_password
from app.models.student import StudentProfile
from app.models.user import User
from app.schemas.auth import TokenResponse, UserRegisterRequest


class EmailAlreadyRegisteredError(ValueError):
    """Raised when registering with an email that already exists."""


class InvalidCredentialsError(ValueError):
    """Raised when login email or password is invalid."""


class InactiveUserError(PermissionError):
    """Raised when an inactive user attempts to authenticate."""


def get_user_by_email(db: Session, email: str) -> User | None:
    stmt = select(User).where(User.email == email.lower().strip())
    return db.execute(stmt).scalar_one_or_none()


def get_user_by_id(db: Session, user_id: uuid.UUID) -> User | None:
    stmt = select(User).where(User.id == user_id)
    return db.execute(stmt).scalar_one_or_none()


def register_user(db: Session, payload: UserRegisterRequest) -> User:
    normalized_email = payload.email.lower().strip()
    existing = get_user_by_email(db, normalized_email)
    if existing is not None:
        raise EmailAlreadyRegisteredError("A user with this email is already registered.")

    user = User(
        email=normalized_email,
        full_name=payload.full_name.strip(),
        hashed_password=hash_password(payload.password),
        role=payload.role,
        is_active=True,
    )
    db.add(user)
    db.flush()

    if payload.role == "student":
        db.add(StudentProfile(user_id=user.id))

    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> TokenResponse:
    user = get_user_by_email(db, email)
    if user is None or not verify_password(password, user.hashed_password):
        raise InvalidCredentialsError("Invalid email or password.")

    if not user.is_active:
        raise InactiveUserError("User account is inactive.")

    settings = get_settings()
    token = create_access_token(
        subject=str(user.id),
        extra_claims={"email": user.email, "role": user.role},
    )
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=settings.access_token_expire_minutes * 60,
    )
