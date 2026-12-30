"""Unit tests for schemas, feature ordering, mocked prediction service, and FastAPI routes."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient
from pydantic import ValidationError

from api.main import app
from api.schemas import StudentPredictionInput
from src.inference.model_loader import (
    EXPECTED_INPUT_FEATURES,
    ModelArtifacts,
    ModelLoadError,
    load_metadata,
)
from src.inference.prediction_service import (
    InvalidPredictionInputError,
    build_feature_dataframe,
    predict_student_grade,
)


def valid_student_payload() -> dict:
    """Return a valid 32-feature UCI student payload (no G3)."""
    return {
        "school": "GP",
        "sex": "F",
        "age": 17,
        "address": "U",
        "famsize": "GT3",
        "Pstatus": "T",
        "Medu": 4,
        "Fedu": 3,
        "Mjob": "teacher",
        "Fjob": "services",
        "reason": "course",
        "guardian": "mother",
        "traveltime": 1,
        "studytime": 3,
        "failures": 0,
        "schoolsup": "no",
        "famsup": "yes",
        "paid": "no",
        "activities": "yes",
        "nursery": "yes",
        "higher": "yes",
        "internet": "yes",
        "romantic": "no",
        "famrel": 4,
        "freetime": 3,
        "goout": 2,
        "Dalc": 1,
        "Walc": 1,
        "health": 5,
        "absences": 2,
        "G1": 15,
        "G2": 16,
    }


class SchemaValidationTests(unittest.TestCase):
    def test_valid_32_features_pass(self) -> None:
        payload = valid_student_payload()
        model = StudentPredictionInput(**payload)
        self.assertEqual(len(model.model_dump()), 32)
        self.assertEqual(model.G1, 15)
        self.assertEqual(model.G2, 16)

    def test_missing_required_field_raises_validation_error(self) -> None:
        payload = valid_student_payload()
        del payload["G2"]
        with self.assertRaises(ValidationError):
            StudentPredictionInput(**payload)

    def test_invalid_range_or_literal_raises_validation_error(self) -> None:
        payload = valid_student_payload()
        payload["G1"] = 25
        with self.assertRaises(ValidationError):
            StudentPredictionInput(**payload)

        payload_bad_school = valid_student_payload()
        payload_bad_school["school"] = "INVALID"
        with self.assertRaises(ValidationError):
            StudentPredictionInput(**payload_bad_school)

    def test_g3_in_input_is_rejected(self) -> None:
        payload = valid_student_payload()
        payload["G3"] = 18
        with self.assertRaises(ValidationError):
            StudentPredictionInput(**payload)


class FeatureOrderingAndMockedPredictionTests(unittest.TestCase):
    def test_build_feature_dataframe_preserves_metadata_order(self) -> None:
        payload = valid_student_payload()
        reversed_payload = dict(reversed(list(payload.items())))
        metadata = load_metadata()
        expected_order = tuple(metadata["input_features"])

        df = build_feature_dataframe(reversed_payload, expected_order, target_name="G3")
        self.assertEqual(tuple(df.columns), expected_order)
        self.assertEqual(len(df), 1)
        self.assertNotIn("G3", df.columns)

    def test_build_feature_dataframe_rejects_g3_and_missing_fields(self) -> None:
        payload = valid_student_payload()
        payload["G3"] = 14
        with self.assertRaises(InvalidPredictionInputError):
            build_feature_dataframe(payload, EXPECTED_INPUT_FEATURES, target_name="G3")

        incomplete = valid_student_payload()
        del incomplete["absences"]
        with self.assertRaises(InvalidPredictionInputError):
            build_feature_dataframe(incomplete, EXPECTED_INPUT_FEATURES, target_name="G3")

    def test_predict_student_grade_with_mocked_artifacts(self) -> None:
        mock_preprocessor = MagicMock()
        mock_preprocessor.transform.return_value = [[0.1, 0.2, 0.3]]

        mock_model = MagicMock()
        mock_model.predict.return_value = [15.42]

        artifacts = ModelArtifacts(
            preprocessor=mock_preprocessor,
            model=mock_model,
            metadata={"best_model": "Random Forest", "target": "G3"},
            input_features=EXPECTED_INPUT_FEATURES,
            model_name="Random Forest",
            target="G3",
        )

        validated = StudentPredictionInput(**valid_student_payload())
        result = predict_student_grade(validated, artifacts=artifacts)

        mock_preprocessor.transform.assert_called_once()
        transformed_df = mock_preprocessor.transform.call_args[0][0]
        self.assertEqual(tuple(transformed_df.columns), EXPECTED_INPUT_FEATURES)
        mock_model.predict.assert_called_once_with([[0.1, 0.2, 0.3]])

        self.assertEqual(result["predicted_grade"], 15.42)
        self.assertEqual(result["model_name"], "Random Forest")
        self.assertEqual(result["target"], "G3")

    def test_load_metadata_rejects_g3_in_input_features(self) -> None:
        with tempfile.TemporaryDirectory() as tmpdir:
            bad_meta = {
                "project": "EduMind AI",
                "dataset": "UCI Student Performance - student-mat.csv",
                "dataset_records": 395,
                "target": "G3",
                "prediction_scenario": "After second grading period",
                "input_features": list(EXPECTED_INPUT_FEATURES) + ["G3"],
                "best_model": "Random Forest",
            }
            Path(tmpdir, "metadata.json").write_text(json.dumps(bad_meta), encoding="utf-8")
            with self.assertRaises(ModelLoadError):
                load_metadata(Path(tmpdir))


class FastAPIEndpointUnitTests(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_root_endpoint(self) -> None:
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["project"], "EduMind AI")
        self.assertIn("message", data)

    def test_health_endpoint_when_model_unavailable(self) -> None:
        app.state.model_loaded = None
        with patch("api.main.load_model_artifacts", side_effect=ModelLoadError("blocked")):
            response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "degraded")
        self.assertFalse(data["model_loaded"])

    def test_model_info_endpoint(self) -> None:
        response = self.client.get("/api/v1/model-info")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["model"], "Random Forest")
        self.assertEqual(data["target"], "G3")
        self.assertEqual(data["input_features"], 32)
        self.assertEqual(data["dataset_records"], 395)

    def test_predictions_endpoint_with_mocked_service(self) -> None:
        mocked_response = {
            "predicted_grade": 15.75,
            "model_name": "Random Forest",
            "target": "G3",
            "message": "Final grade (G3) predicted successfully.",
        }
        with patch("api.main.predict_student_grade", return_value=mocked_response):
            response = self.client.post("/api/v1/predictions", json=valid_student_payload())
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), mocked_response)

    def test_predictions_endpoint_validation_error_returns_422(self) -> None:
        bad_payload = valid_student_payload()
        del bad_payload["G1"]
        response = self.client.post("/api/v1/predictions", json=bad_payload)
        self.assertEqual(response.status_code, 422)

    def test_predictions_endpoint_returns_503_without_internal_paths_when_model_blocked(self) -> None:
        with patch(
            "api.main.predict_student_grade",
            side_effect=ModelLoadError(r"C:\secret\path\random_forest_model.joblib blocked"),
        ):
            response = self.client.post("/api/v1/predictions", json=valid_student_payload())
        self.assertEqual(response.status_code, 503)
        detail = response.json()["detail"]
        self.assertNotIn("C:\\", detail)
        self.assertNotIn("joblib", detail)


if __name__ == "__main__":
    unittest.main()
