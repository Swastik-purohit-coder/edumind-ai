"""Prediction router delegating academic inference to the ML service."""

from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.prediction import Prediction
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.prediction import PredictionRecordResponse, StudentFeaturesInput
from app.services.ml_service import (
    MLServiceHTTPError,
    MLServiceInvalidResponseError,
    MLServiceTimeoutError,
    MLServiceUnavailableError,
)
from app.services.prediction_service import create_student_prediction

router = APIRouter(prefix="/predictions", tags=["Predictions"])


@router.post(
    "",
    response_model=PredictionRecordResponse,
    status_code=status.HTTP_201_CREATED,
)
async def request_prediction(
    features: StudentFeaturesInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Call the deployed ML inference service and store the prediction."""
    try:
        return await create_student_prediction(db=db, user=current_user, features=features)
    except MLServiceTimeoutError as exc:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=str(exc),
        )
    except MLServiceUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        )
    except (MLServiceHTTPError, MLServiceInvalidResponseError) as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        )


@router.get("", response_model=List[PredictionRecordResponse])
def list_my_predictions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List saved predictions for the authenticated user."""
    stmt = (
        select(Prediction)
        .where(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
    )
    return list(db.execute(stmt).scalars().all())
