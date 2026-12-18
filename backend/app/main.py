
import secrets

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from app.api.admin import router as admin_router
from app.api.documents import router as documents_router
from app.api.contact import router as contact_router
from app.api.education import router as education_router
from app.api.experience import router as experience_router
from app.api.health import router as health_router
from app.api.projects import router as projects_router
from app.api.rag_internal import router as rag_internal_router
from app.api.rag_proxy import router as rag_proxy_router
from app.api.skills import router as skills_router
from app.core.config import (
    parse_frontend_origins,
    resolve_session_cookie_samesite,
    settings,
)
from app.api.certifications import router as certifications_router


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="Profile AI",
    description="Portfolio and admin API",
    version="1.0.0",
)


# --------------------------------------------------
# CORS Configuration
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=parse_frontend_origins(settings.FRONTEND_ORIGINS),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-CSRF-Token"],
)

session_secret = settings.SESSION_SECRET
if not session_secret:
    admin_auth_enabled = bool(
        settings.ADMIN_USERNAME or settings.ADMIN_PASSWORD
    )
    if settings.APP_ENV.lower() in {"production", "prod"} or admin_auth_enabled:
        raise RuntimeError(
            "SESSION_SECRET must be configured in production and when "
            "admin credentials are enabled."
        )
    session_secret = secrets.token_urlsafe(32)

app.add_middleware(
    SessionMiddleware,
    secret_key=session_secret,
    session_cookie="profile_ai_admin",
    max_age=8 * 60 * 60,
    same_site=resolve_session_cookie_samesite(
        settings.APP_ENV,
        settings.SESSION_COOKIE_SAMESITE,
    ),
    https_only=settings.APP_ENV.lower() in {"production", "prod"},
)


# --------------------------------------------------
# Root and Health Check Endpoints
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Welcome to Profile AI",
        "status": "running",
    }


app.include_router(health_router)

# @app.get("/health")
# def health_check():
#     return {
#         "status": "healthy",
#     }


app.include_router(contact_router)
app.include_router(admin_router)
app.include_router(projects_router)
app.include_router(skills_router)
app.include_router(experience_router)
app.include_router(education_router)
app.include_router(certifications_router)
app.include_router(documents_router)
app.include_router(rag_internal_router)
app.include_router(rag_proxy_router)