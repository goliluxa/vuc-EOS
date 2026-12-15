import re
from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional, List, Literal
from datetime import datetime

class UserLoginPayload(BaseModel):
    login: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=128)

class UserCreatePayload(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    login: str = Field(min_length=1, max_length=64)
    full_name: str = Field(min_length=3, max_length=255)
    role: Literal["cadet", "teacher", "admin"]
    unit_or_department: str = Field(default="", max_length=128)
    password: str = Field(min_length=8, max_length=128)
    study_group: str | None = Field(default=None, max_length=128)
    platoon: str | None = Field(default=None, max_length=128)

class UserOut(BaseModel):
    id: str
    login: str
    full_name: str
    role: str
    unit_or_department: str
    status: str
    created_at: datetime | None
    study_group: str | None
    platoon: str | None

    model_config = ConfigDict(from_attributes=True)

class SessionUserOut(UserOut):
    phone: str | None
    email: str | None

class ProfileUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    full_name: str = Field(min_length=3, max_length=255)
    phone: str = Field(default="", max_length=32)
    email: str = Field(default="", max_length=254)

    @field_validator("phone")
    @classmethod
    def valid_phone(cls, value: str) -> str:
        if value and (not re.fullmatch(r"\+?[0-9 ()-]+", value) or not 7 <= sum(c.isdigit() for c in value) <= 15):
            raise ValueError("Введите телефон из 7–15 цифр")
        return value

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        if value and not re.fullmatch(r"[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+", value):
            raise ValueError("Введите корректную электронную почту")
        return value

class CadetAssignment(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    study_group: str = Field(default="", max_length=128)
    platoon: str = Field(default="", max_length=128)

class PasswordUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)

class LessonOut(BaseModel):
    id: str
    number: int
    title: str
    description: str
    hours: int
    instructor: str
    status: str
    scheduled_date: Optional[str] = None

    class Config:
        from_attributes = True

class CourseCreate(BaseModel):
    code: str
    title: str
    department: str
    instructor: str
    description: str
    total_hours: int

class CourseOut(BaseModel):
    id: str
    code: str
    title: str
    department: str
    instructor: str
    total_hours: int
    completed_hours: int
    description: str
    lessons: List[LessonOut] = []

    class Config:
        from_attributes = True

class EventCreate(BaseModel):
    title: str
    type: str
    date: str
    time: str
    location: str
    uniform: str
    officer: str
    description: str

class EventOut(BaseModel):
    id: str
    title: str
    type: str
    date: str
    time: str
    location: str
    uniform: str
    officer: str
    description: str
    status: str

    class Config:
        from_attributes = True


class CadetGradeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    subject: str
    grade_val: str
    semester: int | None

