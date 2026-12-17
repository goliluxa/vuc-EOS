import json
from collections.abc import Sequence
from datetime import datetime, date
from pathlib import Path
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Course, Lesson
from ..schemas.catalog import (
    MAX_ACTIVE_LESSONS, MAX_COURSE_SECTIONS,
    ArchivedLesson, CourseData, CourseInput, LessonData, LessonInput, LessonSettings,
)

SEED_PATH = Path(__file__).resolve().parents[1] / "data" / "catalog.json"
LEGACY_LESSON_IDS = {"ovp-les-1": "ovp-1", "ovp-les-2": "ovp-2"}
RUSSIAN_MONTHS = (
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
)


class CatalogLimitExceeded(ValueError):
    pass


def published(lesson: Lesson, today: date) -> bool:
    if lesson.status in (None, "published"):
        return True
    if lesson.status != "scheduled" or not lesson.scheduled_date:
        return False
    try:
        if " " in lesson.scheduled_date:
            day, month, year = lesson.scheduled_date.lower().split()
            release = date(int(year), RUSSIAN_MONTHS.index(month) + 1, int(day))
        else:
            release = date.fromisoformat(lesson.scheduled_date)
    except ValueError:
        return False
    return release <= today


def course_data(course: Course, staff: bool) -> CourseData:
    today = datetime.now(ZoneInfo("Europe/Moscow")).date()
    lessons = []
    archived_lessons = []
    for lesson in sorted(course.lessons, key=lambda row: (row.number, row.id)):
        if lesson.archived:
            if staff:
                archived_lessons.append(ArchivedLesson(
                    id=lesson.id, title=lesson.title, sectionId=(lesson.content or {}).get("sectionId"),
                ))
            continue
        if not staff and not published(lesson, today):
            continue
        lessons.append(LessonData(
            id=lesson.id, number=lesson.number, title=lesson.title,
            description=lesson.description or "", instructor=lesson.instructor or "",
            hours=lesson.hours or 4, status=(lesson.status or "published") if staff else "published",
            scheduledDate=lesson.scheduled_date, **(lesson.content or {}),
        ))
    return CourseData(
        id=course.id, code=course.code, title=course.title, department=course.department or "",
        instructor=course.instructor, description=course.description or "",
        totalHours=course.total_hours or 72, completedHours=course.completed_hours or 0,
        sections=course.sections or [], lessons=lessons, archivedLessons=archived_lessons,
    )


def course_fields(data: CourseInput) -> dict:
    return {
        "code": data.code.upper(), "title": data.title, "department": data.department,
        "instructor": data.instructor, "description": data.description, "total_hours": data.totalHours,
    }


def course_record(data: CourseInput, **extra) -> Course:
    return Course(**course_fields(data), **extra)


def lesson_content(data: LessonInput) -> dict:
    return data.model_dump(
        include={"sectionId", "materials", "questions", "assignmentText", "deadlineDate"},
        exclude_none=True,
    )


def lesson_fields(data: LessonSettings) -> dict:
    return {
        "title": data.title, "description": data.description, "hours": data.hours,
        "instructor": data.instructor, "status": data.status, "scheduled_date": data.scheduledDate,
    }


def lesson_record(data: LessonInput, number: int, **extra) -> Lesson:
    return Lesson(number=number, **lesson_fields(data), content=lesson_content(data), **extra)


def fill_missing_material_links(lesson: Lesson, source: LessonInput) -> None:
    if lesson.content is None:
        lesson.content = lesson_content(source)
        return
    sources = {item.id: item for item in source.materials if item.url}
    if not sources:
        return
    materials = list(lesson.content.get("materials", []))
    changed = False
    for index, item in enumerate(materials):
        match = sources.get(item.get("id"))
        if not match or item.get("url"):
            continue
        if (item.get("title"), item.get("fileName"), item.get("format")) != (match.title, match.fileName, match.format):
            continue
        materials[index] = {**item, "url": match.url, "fileSize": match.fileSize}
        changed = True
    if changed:
        lesson.content = {**lesson.content, "materials": materials}


def merge_catalog(db: Session, records: Sequence[CourseData], *, seed: bool = False) -> None:
    for data in records:
        course = db.get(Course, data.id, with_for_update=True) or db.scalar(
            select(Course).where(Course.code == data.code.upper()).with_for_update()
        )
        if course is None:
            course = course_record(data, id=data.id, completed_hours=data.completedHours)
            db.add(course)
            db.flush()
        sections = {section["id"]: section for section in course.sections or []}
        for section in data.sections:
            if section.id in sections:
                continue
            if not seed and len(sections) >= MAX_COURSE_SECTIONS:
                raise CatalogLimitExceeded(f"{course.title}: достигнут предел разделов дисциплины")
            sections[section.id] = section.model_dump(exclude_none=True)
        course.sections = list(sections.values())
        active_lessons = sum(not lesson.archived for lesson in course.lessons)
        for lesson_data in data.lessons:
            lesson_id = LEGACY_LESSON_IDS.get(lesson_data.id, lesson_data.id)
            lesson = db.get(Lesson, lesson_id)
            if lesson is None:
                if not seed and active_lessons >= MAX_ACTIVE_LESSONS:
                    raise CatalogLimitExceeded(f"{course.title}: достигнут предел тем дисциплины")
                course.lessons.append(lesson_record(lesson_data, lesson_data.number, id=lesson_id))
                active_lessons += 1
                db.flush()
            elif seed and lesson.course_id == course.id:
                fill_missing_material_links(lesson, lesson_data)
    db.commit()


def seed_catalog(db: Session) -> None:
    records = [CourseData.model_validate(row) for row in json.loads(SEED_PATH.read_text(encoding="utf-8"))]
    merge_catalog(db, records, seed=True)
