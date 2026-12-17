from datetime import date
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from ..database import get_db, lock_writes
from ..models import Course, Lesson, User
from ..schemas.catalog import (
    MAX_ACTIVE_LESSONS, MAX_COURSE_SECTIONS,
    CourseData, CourseImport, CourseInput, CourseOverview, LessonInput, LessonSettings,
    LessonStatusUpdate, Material, SectionInput,
)
from ..services.auth import current_user, require_staff
from ..services.catalog import CatalogLimitExceeded, course_data, course_fields, course_record, lesson_fields, lesson_record, merge_catalog

router = APIRouter(prefix="/api/catalog", tags=["Catalog"])


def editable_course(course_id: str, db: Session = Depends(get_db)) -> Course:
    lock_writes(db)
    course = db.scalar(select(Course).where(Course.id == course_id).with_for_update())
    if course is None:
        raise HTTPException(404, "Дисциплина не найдена")
    return course


def course_lesson(course: Course, lesson_id: str, *, include_archived: bool = False) -> Lesson:
    lesson = next((row for row in course.lessons if row.id == lesson_id and (include_archived or not row.archived)), None)
    if lesson is None:
        raise HTTPException(404, "Тема не найдена")
    return lesson


def save_course(db: Session, course: Course) -> CourseData:
    db.commit()
    return course_data(course, staff=True)


@router.get("", response_model=list[CourseData])
def list_catalog(user: User = Depends(current_user), db: Session = Depends(get_db)):
    courses = db.scalars(select(Course).options(selectinload(Course.lessons)).order_by(Course.created_at, Course.id))
    return [course_data(course, staff=user.role != "cadet") for course in courses]


@router.get("/overview", response_model=list[CourseOverview])
def list_course_overviews(db: Session = Depends(get_db)):
    courses = db.execute(select(Course.id, Course.code, Course.title, Course.total_hours).order_by(Course.created_at, Course.id))
    return [
        CourseOverview(id=course.id, code=course.code, title=course.title, totalHours=course.total_hours or 72)
        for course in courses
    ]


@router.post("", response_model=CourseData, status_code=201, dependencies=[Depends(require_staff)])
def create_discipline(payload: CourseInput, db: Session = Depends(get_db)):
    course = course_record(payload)
    db.add(course)
    try:
        return save_course(db, course)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Дисциплина с таким шифром уже существует")


@router.put("/{course_id}", response_model=CourseData, dependencies=[Depends(require_staff)])
def update_discipline(payload: CourseInput, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    for field, value in course_fields(payload).items():
        setattr(course, field, value)
    try:
        return save_course(db, course)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Дисциплина с таким шифром уже существует")


@router.post("/import", response_model=list[CourseData], dependencies=[Depends(require_staff)])
def import_catalog(payload: list[CourseImport], db: Session = Depends(get_db)):
    lock_writes(db)
    try:
        merge_catalog(db, payload)
    except CatalogLimitExceeded as error:
        db.rollback()
        raise HTTPException(409, str(error)) from error
    courses = db.scalars(select(Course).options(selectinload(Course.lessons)).order_by(Course.created_at, Course.id))
    return [course_data(course, staff=True) for course in courses]


@router.post("/{course_id}/sections", response_model=CourseData, dependencies=[Depends(require_staff)])
def create_section(payload: SectionInput, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    sections = course.sections or []
    if len(sections) >= MAX_COURSE_SECTIONS:
        raise HTTPException(409, "Достигнут предел разделов дисциплины")
    if any(section["title"].casefold() == payload.title.casefold() for section in sections):
        raise HTTPException(409, "Раздел с таким названием уже существует")
    course.sections = [*sections, {"id": str(uuid4()), "title": payload.title, "order": len(sections) + 1}]
    return save_course(db, course)


@router.put("/{course_id}/sections/{section_id}", response_model=CourseData, dependencies=[Depends(require_staff)])
def update_section(section_id: str, payload: SectionInput, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    sections = course.sections or []
    if not any(section["id"] == section_id for section in sections):
        raise HTTPException(404, "Раздел не найден")
    if any(section["id"] != section_id and section["title"].casefold() == payload.title.casefold() for section in sections):
        raise HTTPException(409, "Раздел с таким названием уже существует")
    course.sections = [{**section, "title": payload.title} if section["id"] == section_id else section for section in sections]
    return save_course(db, course)


def verify_schedule(status: str, value: str | None) -> None:
    if status == "scheduled":
        try:
            if not value:
                raise ValueError
            date.fromisoformat(value)
        except ValueError:
            raise HTTPException(422, "Выберите дату открытия темы")


def verify_lesson_settings(payload: LessonSettings, course: Course) -> None:
    if payload.sectionId and not any(section["id"] == payload.sectionId for section in course.sections or []):
        raise HTTPException(422, "Выберите раздел этой дисциплины")
    verify_schedule(payload.status, payload.scheduledDate)


def available_lesson_number(course: Course, preferred: int | None = None) -> int:
    numbers = [lesson.number for lesson in course.lessons if not lesson.archived]
    if len(numbers) >= MAX_ACTIVE_LESSONS:
        raise HTTPException(409, "Достигнут предел тем дисциплины")
    if preferred is not None and preferred not in numbers:
        return preferred
    return max(numbers, default=0) + 1


@router.post("/{course_id}/lessons", response_model=CourseData, dependencies=[Depends(require_staff)])
def create_lesson(payload: LessonInput, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    verify_lesson_settings(payload, course)
    course.lessons.append(lesson_record(payload, available_lesson_number(course)))
    return save_course(db, course)


@router.put("/{course_id}/lessons/{lesson_id}", response_model=CourseData, dependencies=[Depends(require_staff)])
def update_lesson(lesson_id: str, payload: LessonSettings, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    verify_lesson_settings(payload, course)
    lesson = course_lesson(course, lesson_id)
    for field, value in lesson_fields(payload).items():
        setattr(lesson, field, value)
    lesson.content = {**(lesson.content or {}), "sectionId": payload.sectionId}
    return save_course(db, course)


@router.patch("/{course_id}/lessons/{lesson_id}/status", response_model=CourseData, dependencies=[Depends(require_staff)])
def update_status(lesson_id: str, payload: LessonStatusUpdate, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    lesson = course_lesson(course, lesson_id)
    if payload.status == "scheduled":
        verify_schedule(payload.status, payload.scheduledDate)
        lesson.scheduled_date = payload.scheduledDate
    lesson.status = payload.status
    return save_course(db, course)


@router.post("/{course_id}/lessons/{lesson_id}/materials", response_model=CourseData, dependencies=[Depends(require_staff)])
def add_material(lesson_id: str, payload: Material, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    lesson = course_lesson(course, lesson_id)
    if not payload.url:
        raise HTTPException(422, "Добавьте ссылку на материал")
    content = lesson.content or {}
    materials = content.get("materials", [])
    if len(materials) >= 100:
        raise HTTPException(409, "Достигнут предел материалов темы")
    if not any(material["id"] == payload.id for material in materials):
        lesson.content = {**content, "materials": [*materials, payload.model_dump(exclude_none=True)]}
    return save_course(db, course)


@router.put("/{course_id}/lessons/{lesson_id}/materials/{material_id}", response_model=CourseData, dependencies=[Depends(require_staff)])
def update_material(lesson_id: str, material_id: str, payload: Material, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    lesson = course_lesson(course, lesson_id)
    content = lesson.content or {}
    materials = content.get("materials", [])
    if not any(material["id"] == material_id for material in materials):
        raise HTTPException(404, "Материал не найден")
    if payload.id != material_id or not payload.url:
        raise HTTPException(422, "Укажите ссылку на материал")
    updated = payload.model_dump(exclude_none=True)
    lesson.content = {**content, "materials": [updated if material["id"] == material_id else material for material in materials]}
    return save_course(db, course)


@router.post("/{course_id}/lessons/{lesson_id}/move", response_model=CourseData, dependencies=[Depends(require_staff)])
def move_lesson(lesson_id: str, direction: Literal["up", "down"], course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    lesson = course_lesson(course, lesson_id)
    section = (lesson.content or {}).get("sectionId")
    ordered = sorted(
        (row for row in course.lessons if not row.archived and (row.content or {}).get("sectionId") == section),
        key=lambda row: (row.number, row.id),
    )
    index = ordered.index(lesson)
    neighbor = index + (-1 if direction == "up" else 1)
    if 0 <= neighbor < len(ordered):
        other = ordered[neighbor]
        lesson.number, other.number = other.number, lesson.number
    return save_course(db, course)


@router.delete("/{course_id}/lessons/{lesson_id}", response_model=CourseData, dependencies=[Depends(require_staff)])
def archive_lesson(lesson_id: str, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    course_lesson(course, lesson_id).archived = True
    return save_course(db, course)


@router.post("/{course_id}/lessons/{lesson_id}/restore", response_model=CourseData, dependencies=[Depends(require_staff)])
def restore_lesson(lesson_id: str, course: Course = Depends(editable_course), db: Session = Depends(get_db)):
    lesson = course_lesson(course, lesson_id, include_archived=True)
    if lesson.archived:
        lesson.number = available_lesson_number(course, preferred=lesson.number)
        lesson.status = "draft"
        lesson.archived = False
    return save_course(db, course)
