"""Groq model configuration."""

from langchain_groq import ChatGroq

from app.core.config import settings


def create_chat_model() -> ChatGroq:
    """Create the configured Groq chat model."""

    return ChatGroq(
        model="openai/gpt-oss-120b",
        groq_api_key=settings.GROQ_API_KEY,
        temperature=0,
    )


model = create_chat_model()