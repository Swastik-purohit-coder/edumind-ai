"""Prediction orchestration service (ML client + database persistence)."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.prediction import Prediction
from app.models.student import StudentProfile
from app.models.user import User
from app.schemas.prediction import StudentFeaturesInput
from app.services.ml_service import MLServiceClient


async def create_student_prediction(
    db: Session,
    user: User,
    features: StudentFeaturesInput,
    ml_client: MLServiceClient | None = None,
) -> Prediction:
    """Call the deployed ML inference service and persist the prediction record."""
    client = ml_client or MLServiceClient()
    ml_result = await client.predict(features)

    profile_stmt = select(StudentProfile).where(StudentProfile.user_id == user.id)
    profile = db.execute(profile_stmt).scalar_one_or_none()

    record = Prediction(
        user_id=user.id,
        student_profile_id=profile.id if profile is not None else None,
        input_features=features.model_dump(),
        predicted_grade=ml_result.predicted_grade,
        model_name=ml_result.model_name,
        target=ml_result.target,
        message=ml_result.message,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record
