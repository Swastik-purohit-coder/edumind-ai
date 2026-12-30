"""Student profile Pydantic v2 schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class StudentProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    student_code: Optional[str] = None
    school: Optional[str] = None
    grade_level: Optional[str] = None
    academic_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class StudentProfileUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    student_code: Optional[str] = Field(default=None, max_length=64)
    school: Optional[Literal["GP", "MS"]] = None
    grade_level: Optional[str] = Field(default=None, max_length=32)
    academic_notes: Optional[str] = Field(default=None, max_length=2000)
