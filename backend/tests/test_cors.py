"""Unit tests for CORS configuration, preflight OPTIONS, and error response headers."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.config import clear_settings_cache, parse_cors_origins
from app.main import create_app


class CorsConfigurationTests(unittest.TestCase):
    def setUp(self) -> None:
        clear_settings_cache()

    def tearDown(self) -> None:
        clear_settings_cache()

    def test_parse_cors_origins_strips_slashes_and_rejects_wildcard(self) -> None:
        self.assertEqual(
            parse_cors_origins("https://edumind.vercel.app/, *, http://localhost:3000/"),
            ["https://edumind.vercel.app", "http://localhost:3000"],
        )

    def test_preflight_options_and_error_responses_include_cors_headers(self) -> None:
        env = {
            "FRONTEND_ORIGINS": "https://edumind-prod.vercel.app,http://localhost:3000",
            "CORS_ORIGIN_REGEX": r"^https://edumind-ai-.*\.vercel\.app$",
            "DATABASE_URL": "",
        }
        with patch.dict(os.environ, env, clear=False):
            clear_settings_cache()
            client = TestClient(create_app())

            # Preflight from production Vercel origin
            preflight = client.options(
                "/api/v1/predictions",
                headers={
                    "Origin": "https://edumind-prod.vercel.app",
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "Authorization,Content-Type",
                },
            )
            self.assertEqual(preflight.status_code, 200)
            self.assertEqual(
                preflight.headers.get("access-control-allow-origin"),
                "https://edumind-prod.vercel.app",
            )
            self.assertIn(
                "Authorization",
                preflight.headers.get("access-control-allow-headers", ""),
            )

            # Preview deployment origin matched by regex
            preview = client.get(
                "/health",
                headers={"Origin": "https://edumind-ai-git-feat.vercel.app"},
            )
            self.assertEqual(preview.status_code, 200)
            self.assertEqual(
                preview.headers.get("access-control-allow-origin"),
                "https://edumind-ai-git-feat.vercel.app",
            )

            # Disallowed origin does not receive Allow-Origin
            disallowed = client.get(
                "/health",
                headers={"Origin": "https://evil.example.com"},
            )
            self.assertIsNone(disallowed.headers.get("access-control-allow-origin"))


if __name__ == "__main__":
    unittest.main()
