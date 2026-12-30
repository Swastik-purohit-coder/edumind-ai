"""HTTP client for the deployed EduMind AI ML Inference Service."""

from __future__ import annotations

import logging
from typing import Any

import httpx
from pydantic import ValidationError

from app.core.config import get_settings
from app.schemas.prediction import MLPredictionResult, StudentFeaturesInput

logger = logging.getLogger(__name__)


class MLServiceError(RuntimeError):
    """Base error for ML service communication failures."""


class MLServiceTimeoutError(MLServiceError):
    """Raised when the ML service request times out."""


class MLServiceUnavailableError(MLServiceError):
    """Raised when the ML service cannot be reached."""


class MLServiceHTTPError(MLServiceError):
    """Raised when the ML service returns a non-success HTTP status code."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code


class MLServiceInvalidResponseError(MLServiceError):
    """Raised when the ML service returns malformed JSON or an unexpected schema."""


class MLServiceClient:
    """Async HTTP client wrapping POST /api/v1/predictions on the ML service."""

    def __init__(
        self,
        base_url: str | None = None,
        timeout_seconds: float | None = None,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        settings = get_settings()
        self.base_url = (base_url or settings.ml_service_url).rstrip("/")
        self.timeout_seconds = (
            timeout_seconds
            if timeout_seconds is not None
            else settings.ml_service_timeout_seconds
        )
        self._transport = transport

    async def predict(self, features: StudentFeaturesInput) -> MLPredictionResult:
        """Send 32 validated student features to the ML service and parse the prediction."""
        endpoint = f"{self.base_url}/api/v1/predictions"
        payload = features.model_dump()

        try:
            async with httpx.AsyncClient(
                timeout=self.timeout_seconds,
                transport=self._transport,
            ) as client:
                response = await client.post(endpoint, json=payload)
        except httpx.TimeoutException as exc:
            logger.warning("ML service request timed out: %s", endpoint)
            raise MLServiceTimeoutError("ML inference service timed out.") from exc
        except httpx.RequestError as exc:
            logger.warning(
                "ML service request failed (%s): %s", type(exc).__name__, endpoint
            )
            raise MLServiceUnavailableError(
                "ML inference service is currently unavailable."
            ) from exc

        if response.status_code != 200:
            logger.warning(
                "ML service returned HTTP %s from %s", response.status_code, endpoint
            )
            raise MLServiceHTTPError(
                status_code=response.status_code,
                message=f"ML inference service returned status {response.status_code}.",
            )

        try:
            raw_data: Any = response.json()
        except ValueError as exc:
            logger.warning("ML service returned invalid JSON")
            raise MLServiceInvalidResponseError(
                "ML inference service returned invalid JSON."
            ) from exc

        try:
            return MLPredictionResult.model_validate(raw_data)
        except ValidationError as exc:
            logger.warning("ML service response failed schema validation: %s", exc)
            raise MLServiceInvalidResponseError(
                "ML inference service returned an unexpected response schema."
            ) from exc
