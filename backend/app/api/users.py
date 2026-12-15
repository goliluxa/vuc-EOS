from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..models.entities import UserSession
from ..schemas.entities import CadetAssignment, PasswordUpdate, ProfileUpdate, SessionUserOut, UserCreatePayload, UserLoginPayload, UserOut
from ..services.auth import COOKIE_NAME, ROLES, SessionCookie, current_user, hash_password, password_matches, require_admin, revoke_session, start_session, token_digest
from ..services.library import LIBRARY_COOKIE, LIBRARY_COOKIE_PATH

router = APIRouter(prefix="/api", tags=["Accounts"])


@router.post("/auth/login")
def login(payload: UserLoginPayload, response: Response, db: Session = Depends(get_db), token: SessionCookie = None):
    user = db.scalar(select(User).where(func.lower(User.login) == payload.login.strip().lower()))
    if user is None or user.status != "active" or user.role not in ROLES or not password_matches(payload.password.strip(), user.password):
        raise HTTPException(401, "Неверный логин или пароль")
    start_session(db, user, response, token)
    data = SessionUserOut.model_validate(user).model_dump(mode="json")
    return {"success": True, "user": data}


@router.get("/auth/me", response_model=SessionUserOut)
def session_user(response: Response, user: User = Depends(current_user)):
    response.headers["Cache-Control"] = "no-store"
    return user


@router.post("/auth/logout", status_code=204)
def logout(response: Response, db: Session = Depends(get_db), token: SessionCookie = None):
    revoke_session(db, token)
    db.commit()
    response.delete_cookie(COOKIE_NAME)
    response.delete_cookie(LIBRARY_COOKIE, path=LIBRARY_COOKIE_PATH)


@router.patch("/auth/me", response_model=SessionUserOut)
def update_profile(payload: ProfileUpdate, response: Response, user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.role != "cadet":
        raise HTTPException(403, "Редактирование доступно в профиле курсанта")
    user.full_name = payload.full_name
    user.phone = payload.phone or None
    user.email = payload.email or None
    db.commit()
    db.refresh(user)
    response.headers["Cache-Control"] = "no-store"
    return user


@router.get("/users", response_model=list[UserOut], dependencies=[Depends(require_admin)])
def list_users(db: Session = Depends(get_db)):
    return db.scalars(select(User).order_by(User.full_name)).all()


@router.patch("/auth/password", status_code=204)
def change_password(payload: PasswordUpdate, user: User = Depends(current_user), db: Session = Depends(get_db), token: SessionCookie = None):
    if not password_matches(payload.current_password, user.password):
        raise HTTPException(400, "Текущий пароль указан неверно")
    user.password = hash_password(payload.new_password)
    db.execute(delete(UserSession).where(UserSession.user_id == user.id, UserSession.token_digest != token_digest(token or "")))
    db.commit()


@router.post("/users", response_model=UserOut, status_code=201, dependencies=[Depends(require_admin)])
def create_user(payload: UserCreatePayload, db: Session = Depends(get_db)):
    user = User(
        login=payload.login.lower(), full_name=payload.full_name, role=payload.role,
        unit_or_department=payload.unit_or_department, password=hash_password(payload.password),
        study_group=payload.study_group if payload.role == "cadet" else None,
        platoon=payload.platoon if payload.role == "cadet" else None,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Пользователь с таким логином уже существует")
    db.refresh(user)
    return user


@router.patch("/users/{user_id}/assignment", response_model=UserOut, dependencies=[Depends(require_admin)])
def update_assignment(user_id: str, payload: CadetAssignment, db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if user is None or user.role != "cadet":
        raise HTTPException(404, "Курсант не найден")
    user.study_group = payload.study_group or None
    user.platoon = payload.platoon or None
    db.commit()
    db.refresh(user)
    return user


@router.delete("/users/{user_id}", status_code=204, dependencies=[Depends(require_admin)])
def suspend_user(user_id: str, db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(404, "Пользователь не найден")
    if user.role == "admin":
        raise HTTPException(403, "Блокировка администратора здесь недоступна")
    user.status = "suspended"
    db.commit()
