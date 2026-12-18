from pathlib import Path
from urllib.parse import urlsplit

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


RAG_ENV_FILE = Path(__file__).resolve().parents[1] / ".env"


class Settings(BaseSettings):
    PORTFOLIO_API_URL: str = "http://localhost:8000"
    PORTFOLIO_INTERNAL_API_TOKEN: SecretStr | None = None
    RAG_API_TOKEN: SecretStr | None = None
    GROQ_API_KEY: SecretStr | None = None
    GITHUB_USERNAME: str | None = None
    GITHUB_TOKEN: SecretStr | None = None
    FRONTEND_ORIGINS: str = Field(min_length=1)
    PORTFOLIO_OWNER_NAME: str = "Ujjwal Kumar Singh"
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    EMBEDDING_DIMENSIONS: int = Field(default=384, ge=1)
    RAG_RETRIEVAL_K: int = Field(default=12, ge=1, le=20)
    RAG_MIN_RELEVANCE_SCORE: float = Field(default=0.15, ge=0.0, le=1.0)
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    EMBEDDING_BATCH_SIZE: int = Field(default=8, ge=1, le=16)

    model_config = SettingsConfigDict(
        env_file=RAG_ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
    )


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
