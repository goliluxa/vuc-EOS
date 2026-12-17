from typing import Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, field_validator

LessonStatus = Literal["published", "draft", "scheduled"]
MAX_COURSE_SECTIONS = 300
MAX_ACTIVE_LESSONS = 1000


class CatalogModel(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)


class Material(CatalogModel):
    id: str
    title: str = Field(min_length=1, max_length=255)
    type: Literal["presentation", "document", "manual", "test", "assignment", "lecture"]
    fileName: str = Field(max_length=255)
    fileSize: str = Field(max_length=32)
    format: Literal["PPTX", "PDF", "DOCX", "TXT", "LINK"]
    url: str | None = Field(default=None, max_length=2048)

    @field_validator("url")
    @classmethod
    def valid_url(cls, value: str | None) -> str | None:
        if value is not None:
            parts = urlsplit(value)
            if parts.scheme not in ("https", "http") or not parts.hostname or parts.username or parts.password:
                raise ValueError("Укажите ссылку HTTP или HTTPS")
        return value


class QuizQuestion(CatalogModel):
    id: str
    question: str = Field(max_length=1024)
    options: list[str] = Field(max_length=20)
    correctOptionIndex: int = Field(ge=0, lt=20)
    explanation: str | None = Field(default=None, max_length=2048)


class SectionInput(CatalogModel):
    title: str = Field(min_length=1, max_length=255)


class Section(SectionInput):
    id: str
    description: str | None = None
    order: int


class LessonSettings(CatalogModel):
    title: str = Field(min_length=1, max_length=255)
    description: str = Field(default="", max_length=12000)
    hours: int = Field(ge=1, le=500)
    instructor: str = Field(default="", max_length=128)
    status: LessonStatus = "published"
    scheduledDate: str | None = Field(default=None, max_length=32)
    sectionId: str | None = None


class LessonInput(LessonSettings):
    materials: list[Material] = Field(default_factory=list, max_length=100)
    questions: list[QuizQuestion] | None = Field(default=None, max_length=200)
    assignmentText: str | None = Field(default=None, max_length=12000)
    deadlineDate: str | None = Field(default=None, max_length=32)


class LessonData(LessonInput):
    id: str
    number: int


class ArchivedLesson(CatalogModel):
    id: str
    title: str
    sectionId: str | None = None


class CourseInput(CatalogModel):
    code: str = Field(min_length=1, max_length=32)
    title: str = Field(min_length=1, max_length=255)
    department: str = Field(default="", max_length=128)
    instructor: str = Field(default="", max_length=128)
    description: str = Field(default="", max_length=12000)
    totalHours: int = Field(ge=1, le=10000)


class CourseData(CourseInput):
    id: str
    completedHours: int = 0
    sections: list[Section] = Field(default_factory=list)
    lessons: list[LessonData] = Field(default_factory=list)
    archivedLessons: list[ArchivedLesson] = Field(default_factory=list)
    isDraft: bool = False


class CourseImport(CourseData):
    sections: list[Section] = Field(default_factory=list, max_length=MAX_COURSE_SECTIONS)
    lessons: list[LessonData] = Field(default_factory=list, max_length=MAX_ACTIVE_LESSONS)


class CourseOverview(CatalogModel):
    id: str
    code: str
    title: str
    totalHours: int


class LessonStatusUpdate(CatalogModel):
    status: LessonStatus
    scheduledDate: str | None = Field(default=None, max_length=32)
