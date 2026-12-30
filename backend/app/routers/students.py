"""Student profile router."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.student import StudentProfile
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.student import StudentProfileResponse, StudentProfileUpdateRequest

router = APIRouter(prefix="/students", tags=["Students"])


@router.get("/me", response_model=StudentProfileResponse)
def get_my_student_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return the authenticated student's profile."""
    stmt = select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    profile = db.execute(stmt).scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student profile not found.",
        )
    return profile


@router.patch("/me", response_model=StudentProfileResponse)
def update_my_student_profile(
    payload: StudentProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update or create the authenticated user's student profile."""
    stmt = select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    profile = db.execute(stmt).scalar_one_or_none()
    if profile is None:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return profile
