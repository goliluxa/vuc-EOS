import hmac
import os
import re
from typing import Annotated
from urllib.parse import urlencode

from fastapi import APIRouter, Cookie, Depends, HTTPException, Path, Query, Response
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, ValidationError

from ..services.auth import SessionCookie, require_admin, token_digest
from ..services.library import LIBRARY_COOKIE, LIBRARY_COOKIE_PATH, library_origin, request_library

router = APIRouter(prefix=LIBRARY_COOKIE_PATH, tags=["Library"])
LibraryCookie = Annotated[str | None, Cookie(alias=LIBRARY_COOKIE)]
BookId = Annotated[int, Path(gt=0)]
EDIT_ROLES = {"admin", "sysadmin"}


class Book(BaseModel):
    id: int
    title: str
    author: str | None = None
    category_id: int | None = None
    category_name: str | None = None
    description: str | None = None
    year: int | None = None
    code: str | None = None
    file_type: str | None = None


class BookCard(Book):
    open_url: str


class Category(BaseModel):
    id: int
    name: str
    slug: str


class Pagination(BaseModel):
    page: int
    total: int
    totalPages: int


class BookPage(BaseModel):
    books: list[Book]
    pagination: Pagination


class BookUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=1, max_length=255)
    author: str = Field(default="", max_length=255)
    category_id: int | None = Field(default=None, gt=0)
    description: str = Field(default="", max_length=16000)
    year: int | None = Field(default=None, ge=1, le=9999)
    code: str = Field(default="", max_length=128)


class LibraryLogin(BaseModel):
    login: str = Field(min_length=1, max_length=128)
    password: str = Field(min_length=1, max_length=256)


class LibraryUser(BaseModel):
    role: str
    must_change_password: bool = False


class Authenticated(BaseModel):
    user: LibraryUser


class LoginResult(Authenticated):
    token: str = Field(pattern=r"^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$", max_length=3000)


class BookUpdateResult(BaseModel):
    book: Book


def validated(schema, value):
    try:
        return TypeAdapter(schema).validate_python(value)
    except ValidationError as error:
        raise HTTPException(502, "Библиотека вернула данные в неизвестном формате") from error


def verify_editor(user: LibraryUser) -> None:
    if user.must_change_password:
        raise HTTPException(403, "Сначала смените временный пароль в библиотеке")
    if user.role not in EDIT_ROLES:
        raise HTTPException(403, "Для изменений нужна учётная запись администратора библиотеки")


def library_editor(portal_session: SessionCookie = None, cookie: LibraryCookie = None) -> str:
    bound, _, token = (cookie or "").partition(":")
    if not portal_session or not hmac.compare_digest(bound.encode(), token_digest(portal_session).encode()) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,3000}", token):
        raise HTTPException(401, "Войдите в учётную запись библиотеки")
    verified = validated(Authenticated, request_library("auth/verify", token=token))
    verify_editor(verified.user)
    return token


def categories():
    return validated(list[Category], request_library("categories"))


def card(book: Book) -> BookCard:
    return BookCard(**book.model_dump(), open_url=f"{library_origin()}/api/books/{book.id}/view")


@router.get("/open", include_in_schema=False)
def open_library(book: str = "", category: str = ""):
    path = "/"
    if re.fullmatch(r"[1-9][0-9]{0,18}", book):
        path = f"/book/{book}"
    elif re.fullmatch(r"[1-9][0-9]{0,18}", category):
        path = f"/category/{category}"
    return RedirectResponse(f"{library_origin()}{path}", status_code=302)


@router.get("/books", response_model=BookPage)
def list_books(q: Annotated[str, Query(max_length=180)] = "",
               category: Annotated[str, Query(max_length=180)] = "",
               page: Annotated[int, Query(ge=1, le=10000)] = 1):
    query = urlencode({"q": q, "category": category, "page": page, "limit": 16})
    return validated(BookPage, request_library("books?" + query))


@router.get("/categories", response_model=list[Category])
def list_categories():
    return categories()


@router.get("/books/{book_id}", response_model=BookCard)
def book_details(book_id: BookId):
    return card(validated(Book, request_library(f"books/{book_id}")))


@router.get("/session", status_code=204, dependencies=[Depends(require_admin), Depends(library_editor)])
def editor_status(response: Response):
    response.headers["Cache-Control"] = "no-store"


@router.post("/session", status_code=204, dependencies=[Depends(require_admin)])
def connect_library(payload: LibraryLogin, response: Response, portal_session: SessionCookie = None):
    if not portal_session:
        raise HTTPException(401, "Войдите в систему")
    result = validated(LoginResult, request_library("auth/login", method="POST", data=payload.model_dump()))
    verify_editor(result.user)
    response.set_cookie(
        LIBRARY_COOKIE, f"{token_digest(portal_session)}:{result.token}", httponly=True,
        secure=os.getenv("SESSION_COOKIE_SECURE") == "1", samesite="strict", max_age=3600, path=LIBRARY_COOKIE_PATH,
    )
    response.headers["Cache-Control"] = "no-store"


@router.delete("/session", status_code=204, dependencies=[Depends(require_admin)])
def disconnect_library(response: Response):
    response.delete_cookie(LIBRARY_COOKIE, path=LIBRARY_COOKIE_PATH)


@router.put("/books/{book_id}", response_model=BookCard, dependencies=[Depends(require_admin)])
def update_book(book_id: BookId, payload: BookUpdate, token: str = Depends(library_editor)):
    fields = payload.model_dump()
    if payload.category_id is None:
        del fields["category_id"]
    elif not any(category.id == payload.category_id for category in categories()):
        raise HTTPException(422, "Выберите существующую категорию")
    result = validated(BookUpdateResult, request_library(f"books/{book_id}", method="PUT", data=fields, token=token))
    return card(result.book)
