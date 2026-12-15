from datetime import date, timedelta
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db, lock_writes
from ..models import Course, User
from ..models.schedule import ScheduleEntry
from ..services.auth import current_user, require_staff

router = APIRouter(prefix="/api/schedule", tags=["Schedule"])
Clock = Annotated[str, Field(pattern=r"^(?:[01][0-9]|2[0-3]):[0-5][0-9]$")]


class EntryInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, from_attributes=True)

    day: date
    starts_at: Clock
    ends_at: Clock
    discipline: str = Field(min_length=1, max_length=255)
    instructor: str = Field(min_length=1, max_length=128)
    location: str = Field(min_length=1, max_length=255)
    study_group: str = Field(default="", max_length=128)
    platoon: str = Field(default="", max_length=128)

    @model_validator(mode="after")
    def valid_entry(self):
        if self.starts_at >= self.ends_at:
            raise ValueError("Время окончания должно быть позже начала")
        if not (self.study_group or self.platoon):
            raise ValueError("Укажите группу или взвод")
        if not date(2000, 1, 1) <= self.day <= date(2099, 12, 31):
            raise ValueError("Выберите дату с 2000 по 2099 год")
        return self


class EntryCreate(EntryInput):
    weeks: int = Field(default=1, ge=1, le=52)


class EntryData(EntryInput):
    id: str


def key(value: str | None) -> str:
    return " ".join((value or "").split()).casefold()


def matches_scope(first: str | None, second: str | None) -> bool:
    return not first or not second or key(first) == key(second)


def conflict(entry: EntryInput, existing: ScheduleEntry) -> bool:
    if entry.ends_at <= existing.starts_at or existing.ends_at <= entry.starts_at:
        return False
    shared_audience = matches_scope(entry.study_group, existing.study_group) and matches_scope(entry.platoon, existing.platoon)
    return shared_audience or key(entry.instructor) == key(existing.instructor) or key(entry.location) == key(existing.location)


def find_conflicts(db: Session, entry: EntryInput, days: list[date], excluded_id: str | None = None):
    existing_rows = db.scalars(select(ScheduleEntry).where(
        ScheduleEntry.day.in_(days), ScheduleEntry.cancelled.is_(False),
    ))
    for row in existing_rows:
        if row.id != excluded_id and conflict(entry, row):
            raise HTTPException(409, f"Пересечение {row.day:%d.%m.%Y} в {row.starts_at}–{row.ends_at}: {row.discipline}")


def get_entry(entry_id: str, db: Session) -> ScheduleEntry:
    lock_writes(db)
    entry = db.scalar(select(ScheduleEntry).where(
        ScheduleEntry.id == entry_id, ScheduleEntry.cancelled.is_(False),
    ).with_for_update())
    if entry is None:
        raise HTTPException(404, "Занятие не найдено")
    return entry


@router.get("", response_model=list[EntryData])
def list_entries(start: date, end: date, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if not 0 <= (end - start).days <= 31:
        raise HTTPException(422, "Выберите период не длиннее 32 дней")
    rows = db.scalars(select(ScheduleEntry).where(
        ScheduleEntry.day.between(start, end), ScheduleEntry.cancelled.is_(False),
    ).order_by(ScheduleEntry.day, ScheduleEntry.starts_at, ScheduleEntry.id)).all()
    if user.role != "cadet":
        return rows
    return [row for row in rows
            if (not row.study_group or key(row.study_group) == key(user.study_group))
            and (not row.platoon or key(row.platoon) == key(user.platoon))]


@router.get("/audiences", dependencies=[Depends(require_staff)])
def list_audiences(db: Session = Depends(get_db)):
    assignments = db.execute(select(User.study_group, User.platoon).where(
        User.role == "cadet", User.status == "active",
    )).all()
    disciplines = db.execute(select(Course.title, Course.instructor).distinct().order_by(
        Course.title, Course.instructor,
    ))
    return {
        "study_groups": sorted({group for group, _ in assignments if group}),
        "platoons": sorted({platoon for _, platoon in assignments if platoon}),
        "disciplines": [
            {"title": title, "instructor": instructor} for title, instructor in disciplines
        ],
    }


@router.post("", response_model=list[EntryData], status_code=201, dependencies=[Depends(require_staff)])
def create_entries(payload: EntryCreate, db: Session = Depends(get_db)):
    lock_writes(db)
    days = [payload.day + timedelta(weeks=week) for week in range(payload.weeks)]
    if days[-1].year > 2099:
        raise HTTPException(422, "Последний повтор должен быть не позже 2099 года")
    find_conflicts(db, payload, days)
    fields = payload.model_dump(exclude={"day", "weeks"})
    entries = [ScheduleEntry(day=day, **fields) for day in days]
    db.add_all(entries)
    db.commit()
    return entries


@router.put("/{entry_id}", response_model=EntryData, dependencies=[Depends(require_staff)])
def update_entry(entry_id: str, payload: EntryInput, db: Session = Depends(get_db)):
    entry = get_entry(entry_id, db)
    find_conflicts(db, payload, [payload.day], excluded_id=entry.id)
    for name, value in payload.model_dump().items():
        setattr(entry, name, value)
    db.commit()
    return entry


@router.delete("/{entry_id}", status_code=204, dependencies=[Depends(require_staff)])
def cancel_entry(entry_id: str, db: Session = Depends(get_db)):
    get_entry(entry_id, db).cancelled = True
    db.commit()
