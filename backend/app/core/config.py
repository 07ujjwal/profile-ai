
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
SessionCookieSameSite = Literal["lax", "strict", "none"]


class Settings(BaseSettings):

    # GitHub configuration
    GITHUB_USERNAME: str
    GITHUB_TOKEN: str | None = None

    # LLM configuration
    GROQ_API_KEY: str | None = None
    HF_TOKEN: SecretStr | None = None

    # Application configuration
    APP_NAME: str = "Profile AI"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORTFOLIO_OWNER_NAME: str = Field(
        default="Ujjwal Kumar Singh",
        min_length=1,
    )
    FRONTEND_ORIGINS: str = (
        "http://localhost:3000,http://127.0.0.1:3000,"
        "https://profile-ai-mauve.vercel.app"
    )
    SESSION_SECRET: str | None = None
    SESSION_COOKIE_SAMESITE: SessionCookieSameSite | None = None
    ADMIN_USERNAME: str | None = None
    ADMIN_PASSWORD: str | None = None

    # RAG retrieval
    RAG_RETRIEVAL_K: int = Field(default=12, ge=1, le=20)
    RAG_MIN_RELEVANCE_SCORE: float = Field(
        default=0.15,
        ge=0.0,
        le=1.0,
    )

    # RAG configuration
    CHROMA_PERSIST_DIRECTORY: str = "./knowledge_base/chroma_db"
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"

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
