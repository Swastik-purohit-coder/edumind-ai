"""Unit tests for the MLServiceClient httpx integration."""

from __future__ import annotations

import unittest

import httpx

from app.schemas.prediction import StudentFeaturesInput
from app.services.ml_service import (
    MLServiceClient,
    MLServiceHTTPError,
    MLServiceInvalidResponseError,
    MLServiceTimeoutError,
    MLServiceUnavailableError,
)


def sample_features() -> StudentFeaturesInput:
    return StudentFeaturesInput(
        school="GP",
        sex="F",
        age=17,
        address="U",
        famsize="GT3",
        Pstatus="T",
        Medu=4,
        Fedu=3,
        Mjob="teacher",
        Fjob="services",
        reason="course",
        guardian="mother",
        traveltime=1,
        studytime=3,
        failures=0,
        schoolsup="no",
        famsup="yes",
        paid="no",
        activities="yes",
        nursery="yes",
        higher="yes",
        internet="yes",
        romantic="no",
        famrel=4,
        freetime=3,
        goout=2,
        Dalc=1,
        Walc=1,
        health=5,
        absences=2,
        G1=15,
        G2=16,
    )


class MLServiceClientTests(unittest.IsolatedAsyncioTestCase):
    async def test_predict_success(self) -> None:
        def handler(request: httpx.Request) -> httpx.Response:
            self.assertEqual(request.method, "POST")
            self.assertEqual(request.url.path, "/api/v1/predictions")
            return httpx.Response(
                200,
                json={
                    "predicted_grade": 15.6,
                    "model_name": "Random Forest",
                    "target": "G3",
                    "message": "Final grade (G3) predicted successfully.",
                },
            )

        client = MLServiceClient(
            base_url="https://ml.example.com",
            transport=httpx.MockTransport(handler),
        )
        result = await client.predict(sample_features())
        self.assertEqual(result.predicted_grade, 15.6)
        self.assertEqual(result.model_name, "Random Forest")
        self.assertEqual(result.target, "G3")

    async def test_predict_timeout(self) -> None:
        def handler(request: httpx.Request) -> httpx.Response:
            raise httpx.ReadTimeout("timed out", request=request)

        client = MLServiceClient(
            base_url="https://ml.example.com",
            transport=httpx.MockTransport(handler),
        )
        with self.assertRaises(MLServiceTimeoutError):
            await client.predict(sample_features())

    async def test_predict_unavailable(self) -> None:
        def handler(request: httpx.Request) -> httpx.Response:
            raise httpx.ConnectError("connection refused", request=request)

        client = MLServiceClient(
            base_url="https://ml.example.com",
            transport=httpx.MockTransport(handler),
        )
        with self.assertRaises(MLServiceUnavailableError):
            await client.predict(sample_features())

    async def test_predict_http_error(self) -> None:
        def handler(_request: httpx.Request) -> httpx.Response:
            return httpx.Response(503, json={"detail": "Model unavailable"})

        client = MLServiceClient(
            base_url="https://ml.example.com",
            transport=httpx.MockTransport(handler),
        )
        with self.assertRaises(MLServiceHTTPError) as ctx:
            await client.predict(sample_features())
        self.assertEqual(ctx.exception.status_code, 503)

    async def test_predict_invalid_json_and_schema(self) -> None:
        def bad_json(_request: httpx.Request) -> httpx.Response:
            return httpx.Response(200, content=b"not-json")

        client_bad_json = MLServiceClient(
            base_url="https://ml.example.com",
            transport=httpx.MockTransport(bad_json),
        )
        with self.assertRaises(MLServiceInvalidResponseError):
            await client_bad_json.predict(sample_features())

        def bad_schema(_request: httpx.Request) -> httpx.Response:
            return httpx.Response(200, json={"unexpected": "payload"})

        client_bad_schema = MLServiceClient(
            base_url="https://ml.example.com",
            transport=httpx.MockTransport(bad_schema),
        )
        with self.assertRaises(MLServiceInvalidResponseError):
            await client_bad_schema.predict(sample_features())


if __name__ == "__main__":
    unittest.main()
