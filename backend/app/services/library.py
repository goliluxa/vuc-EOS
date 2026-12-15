import json
import os
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from fastapi import HTTPException

DEFAULT_ORIGIN = "https://xn--80abaqnbpf2a4b.xn--21-dlc2ep.xn--p1ai"
LIBRARY_COOKIE = "vuc_library_session"
LIBRARY_COOKIE_PATH = "/api/library"
MAX_RESPONSE_SIZE = 2 * 1024 * 1024


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


opener = build_opener(NoRedirect())


def library_origin() -> str:
    origin = (os.getenv("LIBRARY_API_ORIGIN", "").strip() or DEFAULT_ORIGIN).rstrip("/")
    parts = urlsplit(origin)
    schemes = ("https",) if os.getenv("SESSION_COOKIE_SECURE") == "1" else ("http", "https")
    if parts.scheme not in schemes or not parts.hostname or parts.username or parts.password or parts.path or parts.query or parts.fragment:
        raise HTTPException(503, "Адрес библиотеки не настроен")
    return origin


def request_library(path: str, *, method: str = "GET", data: dict | None = None, token: str | None = None):
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = Request(library_origin() + "/api/" + path, headers=headers,
                      data=json.dumps(data).encode() if data is not None else None, method=method)
    try:
        with opener.open(request, timeout=8) as response:
            raw = response.read(MAX_RESPONSE_SIZE + 1)
            if len(raw) > MAX_RESPONSE_SIZE:
                raise HTTPException(502, "Ответ библиотеки слишком большой")
            return json.loads(raw)
    except HTTPError as error:
        error.close()
        messages = {
            400: "Библиотека не приняла введённые данные",
            401: "Проверьте логин и пароль библиотеки или войдите повторно",
            403: "Библиотека отклонила действие",
            404: "Запись в библиотеке не найдена",
            409: "В библиотеке уже есть запись с такими данными",
            429: "Библиотека ограничила запросы. Попробуйте позже",
        }
        code = error.code if error.code in messages else 502
        raise HTTPException(code, messages.get(code, "Библиотека временно недоступна")) from error
    except (URLError, TimeoutError, ValueError, OSError) as error:
        raise HTTPException(502, "Библиотека временно недоступна") from error
