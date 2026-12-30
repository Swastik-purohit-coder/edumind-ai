"""Artifact loader and validator for EduMind AI ML inference."""

from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib

logger = logging.getLogger(__name__)

# Project root: <repo>/ml-service
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_MODELS_DIR = PROJECT_ROOT / "models"

REQUIRED_METADATA_KEYS = (
    "project",
    "dataset",
    "dataset_records",
    "target",
    "prediction_scenario",
    "input_features",
    "best_model",
)

EXPECTED_INPUT_FEATURES = (
    "school",
    "sex",
    "age",
    "address",
    "famsize",
    "Pstatus",
    "Medu",
    "Fedu",
    "Mjob",
    "Fjob",
    "reason",
    "guardian",
    "traveltime",
    "studytime",
    "failures",
    "schoolsup",
    "famsup",
    "paid",
    "activities",
    "nursery",
    "higher",
    "internet",
    "romantic",
    "famrel",
    "freetime",
    "goout",
    "Dalc",
    "Walc",
    "health",
    "absences",
    "G1",
    "G2",
)


class ModelLoadError(RuntimeError):
    """Raised when model artifacts or metadata cannot be loaded or validated."""


@dataclass(frozen=True)
class ModelArtifacts:
    """Container for cached ML inference artifacts and metadata."""

    preprocessor: Any
    model: Any
    metadata: dict[str, Any]
    input_features: tuple[str, ...]
    model_name: str
    target: str


def _validate_metadata(metadata: dict[str, Any]) -> tuple[str, ...]:
    """Validate metadata structure and expected input features."""
    missing_keys = [key for key in REQUIRED_METADATA_KEYS if key not in metadata]
    if missing_keys:
        raise ModelLoadError(
            f"Model metadata is missing required keys: {', '.join(missing_keys)}"
        )

    raw_features = metadata.get("input_features")
    if not isinstance(raw_features, list) or not all(
        isinstance(col, str) and col for col in raw_features
    ):
        raise ModelLoadError("Model metadata 'input_features' must be a list of strings.")

    target = metadata.get("target")
    if target in raw_features:
        raise ModelLoadError(
            f"Target column '{target}' must not be present in 'input_features'."
        )

    missing_features = [
        feat for feat in EXPECTED_INPUT_FEATURES if feat not in raw_features
    ]
    extra_features = [
        feat for feat in raw_features if feat not in EXPECTED_INPUT_FEATURES
    ]
    if missing_features or extra_features:
        raise ModelLoadError(
            "Model metadata 'input_features' does not match expected UCI schema. "
            f"Missing: {missing_features}; Unexpected: {extra_features}"
        )

    if len(set(raw_features)) != len(raw_features):
        raise ModelLoadError("Model metadata 'input_features' contains duplicate names.")

    return tuple(raw_features)


def load_metadata(models_dir: Path | None = None) -> dict[str, Any]:
    """Read and validate metadata.json without loading binary model artifacts."""
    resolved_dir = (models_dir or DEFAULT_MODELS_DIR).resolve()
    metadata_path = resolved_dir / "metadata.json"

    if not metadata_path.is_file():
        raise ModelLoadError(f"Required metadata file not found: {metadata_path.name}")

    try:
        with metadata_path.open("r", encoding="utf-8") as fp:
            metadata = json.load(fp)
    except json.JSONDecodeError as exc:
        raise ModelLoadError(f"Invalid JSON in metadata.json: {exc}") from exc
    except OSError as exc:
        raise ModelLoadError(f"Failed to read metadata.json: {exc}") from exc

    _validate_metadata(metadata)
    return metadata


@lru_cache(maxsize=1)
def load_model_artifacts(models_dir: str | None = None) -> ModelArtifacts:
    """Load and cache preprocessor, Random Forest model, and metadata.

    Args:
        models_dir: Optional directory override (string for lru_cache hashability).

    Returns:
        ModelArtifacts containing the fitted preprocessor, Random Forest model,
        validated metadata, and ordered input feature tuple.
    """
    resolved_dir = (Path(models_dir) if models_dir else DEFAULT_MODELS_DIR).resolve()

    preprocessor_path = resolved_dir / "preprocessor.joblib"
    model_path = resolved_dir / "random_forest_model.joblib"

    for required_file in (preprocessor_path, model_path):
        if not required_file.is_file():
            raise ModelLoadError(
                f"Required model artifact not found: {required_file.name}"
            )

    metadata = load_metadata(resolved_dir)
    input_features = _validate_metadata(metadata)

    try:
        logger.info("Loading preprocessing pipeline from %s", preprocessor_path.name)
        preprocessor = joblib.load(preprocessor_path)

        logger.info("Loading Random Forest model from %s", model_path.name)
        model = joblib.load(model_path)
    except ImportError as exc:
        logger.exception("Native dependency import error while loading ML artifacts")
        raise ModelLoadError(
            f"Unable to load ML runtime dependencies ({type(exc).__name__}: {exc})"
        ) from exc
    except Exception as exc:
        logger.exception("Unexpected error while deserializing ML artifacts")
        raise ModelLoadError(
            f"Failed to load ML artifacts ({type(exc).__name__}: {exc})"
        ) from exc

    model_name = str(metadata.get("best_model", "Random Forest"))
    target = str(metadata.get("target", "G3"))

    logger.info(
        "Successfully loaded ML artifacts: model=%s, target=%s, features=%d",
        model_name,
        target,
        len(input_features),
    )

    return ModelArtifacts(
        preprocessor=preprocessor,
        model=model,
        metadata=metadata,
        input_features=input_features,
        model_name=model_name,
        target=target,
    )


def clear_model_cache() -> None:
    """Clear the cached ML artifacts (intended for tests or manual reloads)."""
    load_model_artifacts.cache_clear()
