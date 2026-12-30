"""Unit tests for password hashing, JWT tokens, and auth endpoints."""

from __future__ import annotations

import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import clear_settings_cache
from app.core.security import (
    InvalidTokenError,
    SecurityConfigurationError,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.db.base import Base
from app.db.session import get_db
from app.main import create_app


class SecurityUtilityTests(unittest.TestCase):
    def setUp(self) -> None:
        clear_settings_cache()

    def tearDown(self) -> None:
        clear_settings_cache()

    def test_password_hashing_and_verification(self) -> None:
        hashed = hash_password("StrongPass123!")
        self.assertNotEqual(hashed, "StrongPass123!")
        self.assertTrue(verify_password("StrongPass123!", hashed))
        self.assertFalse(verify_password("WrongPass!", hashed))

    def test_jwt_create_and_decode(self) -> None:
        with patch.dict(os.environ, {"JWT_SECRET_KEY": "test-secret-key"}, clear=False):
            clear_settings_cache()
            token = create_access_token("user-123", extra_claims={"role": "student"})
            payload = decode_access_token(token)
            self.assertEqual(payload["sub"], "user-123")
            self.assertEqual(payload["role"], "student")

            with self.assertRaises(InvalidTokenError):
                decode_access_token(token + "tampered")

    def test_missing_jwt_secret_raises(self) -> None:
        with patch.dict(os.environ, {"JWT_SECRET_KEY": ""}, clear=False):
            clear_settings_cache()
            with self.assertRaises(SecurityConfigurationError):
                create_access_token("user-123")


class AuthEndpointTests(unittest.TestCase):
    def setUp(self) -> None:
        self._env_patch = patch.dict(
            os.environ,
            {"JWT_SECRET_KEY": "unit-test-jwt-secret", "DATABASE_URL": ""},
            clear=False,
        )
        self._env_patch.start()
        clear_settings_cache()

        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.SessionLocal = sessionmaker(
            bind=self.engine, autocommit=False, autoflush=False, expire_on_commit=False
        )

        self.app = create_app()

        def override_get_db():
            db = self.SessionLocal()
            try:
                yield db
            finally:
                db.close()

        self.app.dependency_overrides[get_db] = override_get_db
        self.client = TestClient(self.app)

    def tearDown(self) -> None:
        self.app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=self.engine)
        self.engine.dispose()
        self._env_patch.stop()
        clear_settings_cache()

    def test_register_login_and_me_flow(self) -> None:
        reg_resp = self.client.post(
            "/api/v1/auth/register",
            json={
                "email": "student@example.com",
                "full_name": "Ada Lovelace",
                "password": "SecurePassword123",
                "role": "student",
            },
        )
        self.assertEqual(reg_resp.status_code, 201)
        reg_data = reg_resp.json()
        self.assertEqual(reg_data["email"], "student@example.com")
        self.assertNotIn("hashed_password", reg_data)

        dup_resp = self.client.post(
            "/api/v1/auth/register",
            json={
                "email": "student@example.com",
                "full_name": "Ada Lovelace",
                "password": "SecurePassword123",
            },
        )
        self.assertEqual(dup_resp.status_code, 409)

        login_resp = self.client.post(
            "/api/v1/auth/login",
            json={"email": "student@example.com", "password": "SecurePassword123"},
        )
        self.assertEqual(login_resp.status_code, 200)
        token = login_resp.json()["access_token"]

        me_resp = self.client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        self.assertEqual(me_resp.status_code, 200)
        self.assertEqual(me_resp.json()["full_name"], "Ada Lovelace")

    def test_educator_registration_is_rejected(self) -> None:
        resp = self.client.post(
            "/api/v1/auth/register",
            json={
                "email": "teacher@example.com",
                "full_name": "Alan Turing",
                "password": "SecurePassword123",
                "role": "educator",
            },
        )
        self.assertEqual(resp.status_code, 422)

    def test_me_requires_valid_token(self) -> None:
        unauth = self.client.get("/api/v1/auth/me")
        self.assertEqual(unauth.status_code, 401)

        bad = self.client.get(
            "/api/v1/auth/me", headers={"Authorization": "Bearer invalid.token.here"}
        )
        self.assertEqual(bad.status_code, 401)


if __name__ == "__main__":
    unittest.main()
