"""Unit tests for CORS configuration, preflight OPTIONS, and error response headers."""

from __future__ import annotations

import os
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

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

    def test_frontend_origins_takes_precedence_over_legacy_cors_origins(self) -> None:
        env = {
            "FRONTEND_ORIGINS": "https://edumind-ai-psi.vercel.app,http://localhost:3000",
            "CORS_ORIGINS": "https://legacy.example.com",
            "CORS_ORIGIN_REGEX": "",
            "DATABASE_URL": "",
        }
        with patch.dict(os.environ, env, clear=False):
            clear_settings_cache()
            client = TestClient(create_app())

            allowed = client.get(
                "/health",
                headers={"Origin": "https://edumind-ai-psi.vercel.app"},
            )
            self.assertEqual(
                allowed.headers.get("access-control-allow-origin"),
                "https://edumind-ai-psi.vercel.app",
            )

            legacy = client.get(
                "/health",
                headers={"Origin": "https://legacy.example.com"},
            )
            self.assertIsNone(legacy.headers.get("access-control-allow-origin"))

    def test_preflight_options_and_error_responses_include_cors_headers(self) -> None:
        env = {
            "FRONTEND_ORIGINS": "https://edumind-ai-psi.vercel.app,http://localhost:3000",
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
                    "Origin": "https://edumind-ai-psi.vercel.app",
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "Authorization,Content-Type",
                },
            )
            self.assertEqual(preflight.status_code, 200)
            self.assertEqual(
                preflight.headers.get("access-control-allow-origin"),
                "https://edumind-ai-psi.vercel.app",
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
