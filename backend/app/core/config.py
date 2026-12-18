
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
SessionCookieSameSite = Literal["lax", "strict", "none"]


class Settings(BaseSettings):

    # Application configuration
    APP_NAME: str = "Profile AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORTFOLIO_OWNER_NAME: str = Field(
        default="Ujjwal Kumar Singh",
        min_length=1,
    )
    FRONTEND_ORIGINS: str = Field(min_length=1)
    SESSION_SECRET: str | None = None
    SESSION_COOKIE_SAMESITE: SessionCookieSameSite | None = None
    ADMIN_USERNAME: str | None = None
    ADMIN_PASSWORD: str | None = None
    RAG_API_URL: str | None = None
    RAG_API_TOKEN: SecretStr | None = None
    PORTFOLIO_INTERNAL_API_TOKEN: SecretStr | None = None
    RAG_EMBEDDING_DIMENSIONS: int = Field(default=384, ge=1)

    model_config = SettingsConfigDict(
        env_file=BACKEND_ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore"
    )


def resolve_session_cookie_samesite(
    app_env: str,
    configured: SessionCookieSameSite | None,
) -> SessionCookieSameSite:
    if configured is not None:
        return configured
    if app_env.lower() in {"production", "prod"}:
        return "none"
    return "lax"


settings = Settings()


def parse_frontend_origins(origins: str) -> list[str]:
    parsed_origins = []
    for value in origins.split(","):
        origin = value.strip().rstrip("/")
        if not origin:
            continue
        parsed = urlsplit(origin)
        if (
            parsed.scheme not in {"http", "https"}
            or not parsed.netloc
            or parsed.path
            or parsed.query
            or parsed.fragment
            or parsed.username
            or parsed.password
        ):
            raise ValueError(
                "FRONTEND_ORIGINS must contain comma-separated origins "
                "without paths, queries, or credentials."
            )
        parsed_origins.append(origin)

    if not parsed_origins:
        raise ValueError("FRONTEND_ORIGINS must include at least one origin.")
    return list(dict.fromkeys(parsed_origins))
