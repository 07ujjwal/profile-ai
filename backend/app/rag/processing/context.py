"""Helpers for formatting RAG documents and conversation history."""

from typing import Any

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage


PORTFOLIO_RECORD_FIELDS = {
    "projects": (
        ("title", "Project"),
        ("summary", "Summary"),
        ("description", "Description"),
        ("skills", "Technologies"),
        ("featured", "Featured"),
        ("status", "Status"),
        ("repository_url", "Repository URL"),
        ("live_url", "Live URL"),
    ),
    "skills": (
        ("name", "Skill"),
        ("category", "Category"),
        ("proficiency", "Proficiency"),
    ),
    "experience": (
        ("role", "Role"),
        ("company", "Company"),
        ("location", "Location"),
        ("employment_type", "Employment type"),
        ("start_date", "Start date"),
        ("end_date", "End date"),
        ("is_current", "Current role"),
        ("description", "Responsibilities"),
        ("skills", "Technologies"),
    ),
    "education": (
        ("degree", "Degree"),
        ("field_of_study", "Field of study"),
        ("institution", "Institution"),
        ("start_date", "Start date"),
        ("end_date", "End date"),
        ("grade", "Grade"),
        ("description", "Details"),
    ),
    "certifications": (
        ("name", "Certification"),
        ("issuer", "Issuer"),
        ("credential_id", "Credential ID"),
        ("credential_url", "Credential URL"),
        ("issue_date", "Issue date"),
        ("expiry_date", "Expiry date"),
    ),
}


def format_portfolio_record(
    category: str,
    record: dict[str, Any],
) -> str:
    """Render structured portfolio fields as labeled, retrievable text."""

    fields = PORTFOLIO_RECORD_FIELDS.get(category)
    if fields is None:
        raise ValueError(f"Unsupported portfolio record category: {category}")

    lines = []
    for field, label in fields:
        value = record.get(field)
        if value is None or value == "":
            continue
        if isinstance(value, list):
            value = ", ".join(str(item) for item in value if item)
        elif isinstance(value, bool):
            value = "Yes" if value else "No"
        else:
            value = str(value).strip()
        if value:
            lines.append(f"{label}: {value}")

    return "\n".join(lines)


def format_documents(documents: list[Any]) -> str:
    """Format retrieved documents with useful provenance metadata."""

    formatted_documents = []
    metadata_fields = (
        ("source_type", "Type"),
        ("category", "Category"),
        ("title", "Title"),
        ("repository", "Repository"),
        ("file_name", "File"),
        ("page", "Page"),
    )

    for index, document in enumerate(documents, start=1):
        content = (getattr(document, "page_content", "") or "").strip()
        if not content:
            continue

        metadata = getattr(document, "metadata", {}) or {}
        source = metadata.get("source")
        details = [
            f"{label}: {metadata[field]}"
            for field, label in metadata_fields
            if metadata.get(field) is not None
            and str(metadata[field]).strip()
        ]
        if source:
            details.insert(0, f"Source: {source}")

        detail_text = "\n".join(details)
        formatted_documents.append(
            f"[Portfolio source {index}]\n"
            f"{detail_text}\n"
            f"Content:\n{content}"
        )

    return "\n\n---\n\n".join(formatted_documents)


def format_history(
    history: list[dict[str, str]] | None,
) -> list[BaseMessage]:
    """Keep conversation turns in their original message roles."""

    formatted_history: list[BaseMessage] = []
    for message in history or []:
        role = message.get("role", "").strip().lower()
        content = message.get("content", "").strip()
        if not content:
            continue
        if role == "user":
            formatted_history.append(HumanMessage(content=content))
        elif role == "assistant":
            formatted_history.append(AIMessage(content=content))

    return formatted_history