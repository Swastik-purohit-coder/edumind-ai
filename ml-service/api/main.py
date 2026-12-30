"""FastAPI entrypoint for the EduMind AI ML Inference Service."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, status

from api.schemas import StudentPredictionInput, StudentPredictionResponse
from src.inference.model_loader import (
    ModelLoadError,
    load_metadata,
    load_model_artifacts,
)
from src.inference.prediction_service import (
    InvalidPredictionInputError,
    PredictionExecutionError,
    predict_student_grade,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(fastapi_app: FastAPI):
    """Attempt to warm up ML artifacts at startup without crashing if blocked."""
    try:
        load_model_artifacts()
        fastapi_app.state.model_loaded = True
        logger.info("Startup warmup succeeded: ML model artifacts are ready.")
    except ModelLoadError as exc:
        fastapi_app.state.model_loaded = False
        logger.warning(
            "Startup warmup could not load ML model artifacts; "
            "service will remain up for diagnostics/metadata. Detail: %s",
            exc,
        )
    yield


app = FastAPI(
    title="EduMind AI API",
    description="Student Performance Prediction using Machine Learning",
    version="1.0.0",
    lifespan=lifespan,
)


def _is_model_loaded() -> bool:
    """Check whether model artifacts are loaded without repeating failed DLL loads."""
    cached = getattr(app.state, "model_loaded", None)
    if cached is not None:
        return bool(cached)
    try:
        load_model_artifacts()
        app.state.model_loaded = True
        return True
    except ModelLoadError:
        app.state.model_loaded = False
        return False


@app.get("/")
def root():
    return {
        "project": "EduMind AI",
        "message": "Student Performance Prediction API",
    }


@app.get("/health")
def health_check():
    model_loaded = _is_model_loaded()
    return {
        "status": "healthy" if model_loaded else "degraded",
        "service": "EduMind AI ML API",
        "model_loaded": model_loaded,
    }


@app.get("/api/v1/model-info")
def model_info():
    try:
        metadata = load_metadata()
        return {
            "model": metadata["best_model"],
            "target": metadata["target"],
            "prediction_scenario": metadata["prediction_scenario"],
            "input_features": len(metadata["input_features"]),
            "dataset": metadata["dataset"],
            "dataset_records": metadata["dataset_records"],
        }
    except ModelLoadError:
        logger.exception("Failed to read model metadata for /api/v1/model-info")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model metadata is currently unavailable.",
        )


@app.post(
    "/api/v1/predictions",
    response_model=StudentPredictionResponse,
    status_code=status.HTTP_200_OK,
)
def create_prediction(payload: StudentPredictionInput):
    try:
        result = predict_student_grade(payload)
        return StudentPredictionResponse(**result)
    except InvalidPredictionInputError as exc:
        logger.warning("Rejected invalid prediction input: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid student input payload.",
        )
    except ModelLoadError:
        logger.exception("Prediction failed because ML model artifacts could not load")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ML inference model is currently unavailable.",
        )
    except PredictionExecutionError:
        logger.exception("Prediction execution failed")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Prediction could not be completed due to an inference error.",
        )
    except Exception:
        logger.exception("Unexpected error during prediction request")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while processing the prediction.",
        )
