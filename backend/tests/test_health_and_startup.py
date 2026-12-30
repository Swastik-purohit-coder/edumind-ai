"""Startup and /health endpoint tests without assuming DB connectivity."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.config import clear_settings_cache
from app.db.session import reset_db_engine
from app.main import create_app


class HealthAndStartupTests(unittest.TestCase):
    def setUp(self) -> None:
        clear_settings_cache()
        reset_db_engine()

    def tearDown(self) -> None:
        clear_settings_cache()
        reset_db_engine()

    def test_health_starts_cleanly_without_database_url(self) -> None:
        with patch.dict(os.environ, {"DATABASE_URL": ""}, clear=False):
            clear_settings_cache()
            reset_db_engine()
            app = create_app()
            with TestClient(app) as client:
                resp = client.get("/health")
                self.assertEqual(resp.status_code, 200)
                data = resp.json()
                self.assertEqual(data["status"], "degraded")
                self.assertEqual(data["database"], "not_configured")


if __name__ == "__main__":
    unittest.main()
