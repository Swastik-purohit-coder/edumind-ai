"""Real model integration tests (requires OS permission to load scikit-learn native DLLs)."""

from __future__ import annotations

import unittest

from src.inference.model_loader import (
    ModelLoadError,
    clear_model_cache,
    load_model_artifacts,
)
from src.inference.prediction_service import predict_student_grade
from tests.test_api_and_prediction_unit import valid_student_payload


class RealModelIntegrationTests(unittest.TestCase):
    def setUp(self) -> None:
        clear_model_cache()

    def test_load_real_artifacts_and_predict(self) -> None:
        try:
            artifacts = load_model_artifacts()
        except ModelLoadError as exc:
            self.skipTest(f"Real model loading unavailable in current environment: {exc}")

        result = predict_student_grade(valid_student_payload(), artifacts=artifacts)
        self.assertEqual(result["model_name"], "Random Forest")
        self.assertEqual(result["target"], "G3")
        self.assertGreaterEqual(result["predicted_grade"], 0.0)
        self.assertLessEqual(result["predicted_grade"], 20.0)


if __name__ == "__main__":
    unittest.main()
