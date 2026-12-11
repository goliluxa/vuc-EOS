import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta
from typing import Annotated

from fastapi import Cookie, Depends, HTTPException, Response
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.entities import User, UserSession

COOKIE_NAME = "vuc_session"
SESSION_AGE = timedelta(hours=12)
HASH_PREFIX = "pbkdf2_sha256$"
HASH_ROUNDS = 600_000
ROLES = ("cadet", "teacher", "admin")
LEGACY_ROLES = {"officer": "admin", "methodist": "teacher", "deputy": "teacher"}


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), HASH_ROUNDS)
    return f"{HASH_PREFIX}{salt}${digest.hex()}"


def password_matches(password: str, stored: str) -> bool:
    salt = stored.split("$")[1] if stored.startswith(HASH_PREFIX) else None
    return hmac.compare_digest(hash_password(password, salt), stored)


def token_digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def start_session(db: Session, user: User, response: Response, previous: str | None) -> None:
    revoke_session(db, previous)
    token = secrets.token_urlsafe(32)
    now = datetime.utcnow()
    db.execute(delete(UserSession).where(UserSession.expires_at <= now))
    db.add(UserSession(token_digest=token_digest(token), user_id=user.id, expires_at=now + SESSION_AGE))
    db.commit()
    response.set_cookie(
        COOKIE_NAME, token, max_age=int(SESSION_AGE.total_seconds()), httponly=True,
        secure=os.getenv("SESSION_COOKIE_SECURE") == "1", samesite="lax",
    )
    response.headers["Cache-Control"] = "no-store"


def revoke_session(db: Session, token: str | None) -> None:
    if token:
        db.execute(delete(UserSession).where(UserSession.token_digest == token_digest(token)))


SessionCookie = Annotated[str | None, Cookie(alias=COOKIE_NAME)]


def current_user(db: Session = Depends(get_db), token: SessionCookie = None) -> User:
    user = None if not token else db.scalar(
        select(User).join(UserSession, UserSession.user_id == User.id).where(
            UserSession.token_digest == token_digest(token),
            UserSession.expires_at > datetime.utcnow(),
            User.status == "active",
            User.role.in_(ROLES),
        )
    )
    if user is None:
        raise HTTPException(401, "Войдите в систему")
    return user


def require_staff(user: User = Depends(current_user)) -> User:
    if user.role == "cadet":
        raise HTTPException(403, "Этот раздел доступен сотрудникам")
    return user


def require_admin(user: User = Depends(current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Требуются права администратора")
    return user
