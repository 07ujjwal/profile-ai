"""Helpers for formatting retrieved documents and chat history."""

from typing import Any


def format_documents(documents: list[Any]) -> str:
    """Format retrieved documents into readable context."""

    formatted_documents = []

    for index, document in enumerate(documents, start=1):
        content = (
            getattr(document, "page_content", "") or ""
        ).strip()

        if not content:
            continue

        metadata = getattr(document, "metadata", {}) or {}

        source = metadata.get("source") or "Not specified"
        category = metadata.get("category") or "Not specified"
        file_name = metadata.get("file_name") or "Not specified"

        formatted_document = (
            f"Portfolio Source {index}\n"
            f"Source: {source}\n"
            f"Category: {category}\n"
            f"File: {file_name}\n"
            f"Content:\n{content}"
        )

        formatted_documents.append(formatted_document)

    return "\n\n---\n\n".join(formatted_documents)


def format_history(
    history: list[dict] | None,
) -> str:
    """Format previous conversation messages."""

    if not history:
        return "No previous conversation."

    formatted_history = []

    for message in history:
        role = str(
            message.get("role", "unknown")
        ).capitalize()

        content = str(
            message.get("content", "")
        ).strip()

        if content:
            formatted_history.append(
                f"{role}: {content}"
            )

    if not formatted_history:
        return "No previous conversation."

    return "\n".join(formatted_history)