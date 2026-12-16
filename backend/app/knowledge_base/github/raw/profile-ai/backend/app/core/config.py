
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    # GitHub configuration
    GITHUB_USERNAME: str
    GITHUB_TOKEN: str | None = None

    # LLM configuration
    GROQ_API_KEY: str | None = None

    # Application configuration
    APP_NAME: str = "Profile AI"
    APP_ENV: str = "development"
    DEBUG: bool = True

    # RAG configuration
    CHROMA_PERSIST_DIRECTORY: str = "./knowledge_base/chroma_db"
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
