"""Prediction service for EduMind AI student final grade (G3) inference."""

from __future__ import annotations

import logging
from typing import Any, Mapping

import numpy as np
import pandas as pd
from pydantic import BaseModel

from src.inference.model_loader import (
    ModelArtifacts,
    ModelLoadError,
    load_model_artifacts,
)

logger = logging.getLogger(__name__)


class InvalidPredictionInputError(ValueError):
    """Raised when input payload is missing required features or has invalid fields."""


class PredictionExecutionError(RuntimeError):
    """Raised when preprocessing or model inference fails."""


def _extract_payload_dict(student_data: BaseModel | Mapping[str, Any]) -> dict[str, Any]:
    """Convert a Pydantic model or mapping into a plain dictionary."""
    if isinstance(student_data, BaseModel):
        return student_data.model_dump()
    if isinstance(student_data, Mapping):
        return dict(student_data)
    raise InvalidPredictionInputError(
        "Student data must be a Pydantic model or dictionary mapping."
    )


def build_feature_dataframe(
    student_data: BaseModel | Mapping[str, Any],
    ordered_features: tuple[str, ...],
    target_name: str = "G3",
) -> pd.DataFrame:
    """Build a single-row DataFrame with columns ordered per metadata.

    Never includes the target column (`G3`) and never fabricates missing features.
    """
    payload = _extract_payload_dict(student_data)

    if target_name in payload:
        raise InvalidPredictionInputError(
            f"Target column '{target_name}' must not be included in prediction inputs."
        )

    missing = [col for col in ordered_features if col not in payload]
    if missing:
        raise InvalidPredictionInputError(
            f"Missing required input features: {', '.join(missing)}"
        )

    ordered_row = {col: payload[col] for col in ordered_features}
    df = pd.DataFrame([ordered_row], columns=list(ordered_features))
    return df


def predict_student_grade(
    student_data: BaseModel | Mapping[str, Any],
    artifacts: ModelArtifacts | None = None,
) -> dict[str, Any]:
    """Run preprocessing and Random Forest inference for a single student.

    Args:
        student_data: Validated student input (32 UCI features, excluding G3).
        artifacts: Optional pre-loaded/mocked ModelArtifacts for testing.

    Returns:
        Dictionary matching StudentPredictionResponse fields.
    """
    resolved_artifacts = artifacts or load_model_artifacts()

    df = build_feature_dataframe(
        student_data=student_data,
        ordered_features=resolved_artifacts.input_features,
        target_name=resolved_artifacts.target,
    )

    try:
        transformed_features = resolved_artifacts.preprocessor.transform(df)
        raw_predictions = resolved_artifacts.model.predict(transformed_features)
    except Exception as exc:
        logger.exception("Error during preprocessing or model inference")
        raise PredictionExecutionError(
            f"Inference failed ({type(exc).__name__})."
        ) from exc

    if len(raw_predictions) != 1:
        raise PredictionExecutionError(
            f"Expected 1 prediction output, received {len(raw_predictions)}."
        )

    raw_value = float(np.asarray(raw_predictions).ravel()[0])
    if not np.isfinite(raw_value):
        raise PredictionExecutionError("Model returned a non-finite prediction value.")

    clamped_grade = round(min(20.0, max(0.0, raw_value)), 2)

    logger.info(
        "Prediction completed: model=%s target=%s predicted_grade=%.2f",
        resolved_artifacts.model_name,
        resolved_artifacts.target,
        clamped_grade,
    )

    return {
        "predicted_grade": clamped_grade,
        "model_name": resolved_artifacts.model_name,
        "target": resolved_artifacts.target,
        "message": "Final grade (G3) predicted successfully.",
    }
