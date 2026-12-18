from io import BytesIO
import logging
from typing import Any

import httpx
from pypdf import PdfReader

from rag_api.github import GitHubRateLimitError, GitHubRepositoryLoader
from rag_api.portfolio_client import PortfolioApiClient
from rag_api.settings import settings
from rag_api.types import RagDocument


logger = logging.getLogger(__name__)

PORTFOLIO_FIELDS = {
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


def format_portfolio_record(category: str, record: dict[str, Any]) -> str:
    fields = PORTFOLIO_FIELDS.get(category)
    if fields is None:
        raise ValueError(f"Unsupported portfolio category: {category}")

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


def load_knowledge_base(
    portfolio: PortfolioApiClient,
) -> tuple[list[RagDocument], list[str]]:
    records_by_category = portfolio.get_portfolio_records()
    warnings = []
    owner_name = settings.PORTFOLIO_OWNER_NAME.strip()
    documents = [
        RagDocument(
            page_content=(
                f"Portfolio owner: {owner_name}.\n"
                f"{owner_name} is the person this portfolio represents."
            ),
            metadata={
                "source": "profile",
                "source_type": "profile",
                "category": "profile",
                "title": owner_name,
            },
        )
    ]

    for category, records in records_by_category.items():
        if category not in PORTFOLIO_FIELDS:
            continue
        for record in records:
            content = format_portfolio_record(category, record)
            if content:
                documents.append(
                    RagDocument(
                        page_content=content,
                        metadata={
                            "source": "portfolio_api",
                            "source_type": category,
                            "category": category,
                            "title": str(
                                record.get("title")
                                or record.get("name")
                                or record.get("role")
                                or record.get("degree")
                                or ""
                            ),
                            "record_id": str(record.get("id", "")),
                        },
                    )
                )

    uploaded_documents = portfolio.get_uploaded_documents()
    for uploaded in uploaded_documents:
        try:
            pdf_content = portfolio.get_document_content(uploaded["id"])
        except httpx.HTTPStatusError as error:
            if error.response.status_code != 409:
                raise
            warning = (
                f"Skipped PDF '{uploaded['filename']}' because its stored file "
                "bytes are unavailable. Re-upload it to include it in the index."
            )
            logger.warning(
                "Skipping legacy PDF document %s (%s): stored file bytes are unavailable.",
                uploaded["id"],
                uploaded["filename"],
            )
            warnings.append(warning)
            continue

        reader = PdfReader(BytesIO(pdf_content))
        for page_number, page in enumerate(reader.pages, start=1):
            text = (page.extract_text() or "").strip()
            if not text:
                continue
            documents.append(
                RagDocument(
                    page_content=text,
                    metadata={
                        "source": "pdf",
                        "source_type": "uploaded_pdf",
                        "document_id": uploaded["id"],
                        "title": uploaded["title"],
                        "file_name": uploaded["filename"],
                        "page": page_number,
                    },
                )
            )

    github_loader = GitHubRepositoryLoader()
    try:
        try:
            github_documents = github_loader.load()
        except GitHubRateLimitError as error:
            warning = (
                f"{error} GitHub source indexing was skipped; configure "
                "GITHUB_TOKEN or retry after the rate limit resets."
            )
            logger.warning(warning)
            warnings.append(warning)
        else:
            documents.extend(github_documents)
    finally:
        github_loader.close()

    logger.info(
        "Loaded %d portfolio, PDF, profile, and GitHub source documents",
        len(documents),
    )
    return documents, warnings


def split_documents(
    documents: list[RagDocument],
    *,
    chunk_size: int = 1000,
    chunk_overlap: int = 200,
) -> list[RagDocument]:
    if chunk_size < 1 or chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("Invalid chunk size or overlap.")

    chunks = []
    separators = ("\nclass ", "\ndef ", "\nasync def ", "\n\n", "\n", " ")
    for document in documents:
        text = document.page_content.strip()
        if not text:
            continue
        start = 0
        while start < len(text):
            end = min(start + chunk_size, len(text))
            if end < len(text):
                minimum_break = start + chunk_size // 2
                candidates = [
                    text.rfind(separator, minimum_break, end)
                    for separator in separators
                ]
                split_at = max(candidates)
                if split_at > start:
                    end = split_at

            chunk_text = text[start:end].strip()
            if chunk_text:
                metadata = dict(document.metadata)
                metadata["start_index"] = start
                chunks.append(
                    RagDocument(
                        page_content=chunk_text,
                        metadata=metadata,
                    )
                )

            if end >= len(text):
                break
            start = max(start + 1, end - chunk_overlap)

    return chunks
