"""ORM model exports for Alembic metadata discovery."""

from app.models.prediction import Prediction
from app.models.student import StudentProfile
from app.models.user import User

__all__ = ["User", "StudentProfile", "Prediction"]
