import hmac

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field

from app.core.admin_auth import (
    ADMIN_SESSION_KEY,
    CSRF_SESSION_KEY,
    create_csrf_token,
    require_admin_csrf,
    require_trusted_origin,
)
from app.core.config import settings


router = APIRouter(
    prefix="/api/admin",
    tags=["Admin authentication"],
)


class AdminLoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=256)


class AdminSessionResponse(BaseModel):
    authenticated: bool
    csrf_token: str | None = None


@router.post(
    "/login",
    response_model=AdminSessionResponse,
    dependencies=[Depends(require_trusted_origin)],
)
def login(
    credentials: AdminLoginRequest,
    request: Request,
) -> AdminSessionResponse:
    username = settings.ADMIN_USERNAME
    password = settings.ADMIN_PASSWORD
    if not username or not password or len(password) < 16:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin credentials are not configured securely.",
        )

    username_matches = hmac.compare_digest(
        credentials.username.encode("utf-8"),
        username.encode("utf-8"),
    )
    password_matches = hmac.compare_digest(
        credentials.password.encode("utf-8"),
        password.encode("utf-8"),
    )
    if not (username_matches and password_matches):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )

    csrf_token = create_csrf_token()
    request.session.clear()
    request.session[ADMIN_SESSION_KEY] = True
    request.session[CSRF_SESSION_KEY] = csrf_token
    return AdminSessionResponse(
        authenticated=True,
        csrf_token=csrf_token,
    )


@router.get(
    "/session",
    response_model=AdminSessionResponse,
)
def get_admin_session(request: Request) -> AdminSessionResponse:
    if request.session.get(ADMIN_SESSION_KEY) is not True:
        return AdminSessionResponse(authenticated=False)

    csrf_token = request.session.get(CSRF_SESSION_KEY)
    if not isinstance(csrf_token, str):
        csrf_token = create_csrf_token()
        request.session[CSRF_SESSION_KEY] = csrf_token

    return AdminSessionResponse(
        authenticated=True,
        csrf_token=csrf_token,
    )


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_csrf)],
)
def logout(request: Request) -> None:
    request.session.clear()
