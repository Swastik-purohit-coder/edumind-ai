"""Unit tests for database configuration and health behavior."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from fastapi import HTTPException

from app.core.config import (
    clear_settings_cache,
    normalize_database_url,
    parse_cors_origins,
)
from app.db.session import check_database_health, get_db, reset_db_engine


class DatabaseConfigTests(unittest.TestCase):
    def setUp(self) -> None:
        clear_settings_cache()
        reset_db_engine()

    def tearDown(self) -> None:
        clear_settings_cache()
        reset_db_engine()

    def test_normalize_database_url_for_neon(self) -> None:
        self.assertIsNone(normalize_database_url(None))
        self.assertIsNone(normalize_database_url("   "))
        self.assertEqual(
            normalize_database_url("postgres://u:p@ep-1.neon.tech/db?sslmode=require"),
            "postgresql+psycopg://u:p@ep-1.neon.tech/db?sslmode=require",
        )
        self.assertEqual(
            normalize_database_url("postgresql://u:p@ep-1.neon.tech/db?sslmode=require"),
            "postgresql+psycopg://u:p@ep-1.neon.tech/db?sslmode=require",
        )

    def test_parse_cors_origins(self) -> None:
        self.assertEqual(
            parse_cors_origins("http://localhost:3000, https://app.example.com"),
            ["http://localhost:3000", "https://app.example.com"],
        )
        self.assertEqual(parse_cors_origins(""), [])

    def test_health_and_get_db_when_database_url_unset(self) -> None:
        with patch.dict(os.environ, {"DATABASE_URL": ""}, clear=False):
            clear_settings_cache()
            reset_db_engine()
            status_label, is_ok = check_database_health()
            self.assertEqual(status_label, "not_configured")
            self.assertFalse(is_ok)

            gen = get_db()
            with self.assertRaises(HTTPException) as ctx:
                next(gen)
            self.assertEqual(ctx.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
