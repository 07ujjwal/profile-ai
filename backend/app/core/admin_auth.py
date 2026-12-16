import hmac
import secrets

from fastapi import HTTPException, Request, status

from app.core.config import settings


ADMIN_SESSION_KEY = "admin_authenticated"
CSRF_SESSION_KEY = "csrf_token"
CSRF_HEADER = "X-CSRF-Token"

ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in settings.FRONTEND_ORIGINS.split(",")
    if origin.strip()
]


def require_trusted_origin(request: Request) -> None:
    origin = request.headers.get("origin", "").rstrip("/")
    if origin not in ALLOWED_ORIGINS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Request origin is not allowed.",
        )


def require_admin(request: Request) -> None:
    if request.session.get(ADMIN_SESSION_KEY) is not True:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin authentication is required.",
        )


def require_admin_csrf(request: Request) -> None:
    require_admin(request)
    require_trusted_origin(request)

    expected_token = request.session.get(CSRF_SESSION_KEY)
    supplied_token = request.headers.get(CSRF_HEADER)
    if (
        not isinstance(expected_token, str)
        or not isinstance(supplied_token, str)
        or not hmac.compare_digest(
            expected_token.encode("utf-8"),
            supplied_token.encode("utf-8"),
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="A valid CSRF token is required.",
        )


def create_csrf_token() -> str:
    return secrets.token_urlsafe(32)
