from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Course, Event, Grade, User
from ..schemas import entities as schemas
from ..services.auth import current_user, require_staff

router = APIRouter(prefix="/api", tags=["Core"])

@router.get("/grades/me", response_model=list[schemas.CadetGradeOut])
def list_my_grades(
    response: Response,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):
    if user.role != "cadet":
        raise HTTPException(status_code=403, detail="Успеваемость доступна курсанту")

    response.headers["Cache-Control"] = "no-store"
    return db.scalars(
        select(Grade)
        .where(Grade.cadet_id == user.id)
        .order_by(Grade.semester, Grade.subject, Grade.id)
    ).all()

@router.get("/courses", response_model=List[schemas.CourseOut], dependencies=[Depends(require_staff)])
def list_courses(db: Session = Depends(get_db)):
    return db.query(Course).all()

@router.post("/courses", response_model=schemas.CourseOut, dependencies=[Depends(require_staff)])
def create_course(payload: schemas.CourseCreate, db: Session = Depends(get_db)):
    clean_code = payload.code.strip().upper()
    existing = db.query(Course).filter(Course.code == clean_code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Курс с таким шифром уже существует")
    c = Course(
        code=clean_code,
        title=payload.title.strip(),
        department=payload.department.strip(),
        instructor=payload.instructor.strip(),
        description=payload.description.strip(),
        total_hours=payload.total_hours
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return c

@router.get("/events", response_model=List[schemas.EventOut], dependencies=[Depends(require_staff)])
def list_events(db: Session = Depends(get_db)):
    return db.query(Event).all()

@router.post("/events", response_model=schemas.EventOut, dependencies=[Depends(require_staff)])
def create_event(payload: schemas.EventCreate, db: Session = Depends(get_db)):
    ev = Event(
        title=payload.title.strip(),
        type=payload.type,
        date=payload.date,
        time=payload.time,
        location=payload.location,
        uniform=payload.uniform,
        officer=payload.officer,
        description=payload.description
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)
    return ev

