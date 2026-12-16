
import logging
import math
import re

from langchain_core.documents import Document

from app.core.config import settings
from app.rag.indexing.vector_store import get_vector_store


logger = logging.getLogger(__name__)

FOLLOW_UP_PATTERN = re.compile(
    r"\b(?:it|its|they|them|this|that|these|those|he|she|his|her|their|"
    r"one|first|second|another|same|more|else|further)\b",
    re.IGNORECASE,
)


def build_retrieval_query(
    query: str,
    history: list[dict[str, str]] | None,
) -> str:
    """Resolve short follow-ups using the last user question for search only."""

    normalized_query = query.strip()
    if not history or not FOLLOW_UP_PATTERN.search(normalized_query):
        return normalized_query

    previous_question = next(
        (
            message.get("content", "").strip()
            for message in reversed(history)
            if message.get("role", "").lower() == "user"
            and message.get("content", "").strip()
        ),
        "",
    )
    if not previous_question:
        return normalized_query

    return (
        f"Previous portfolio question: {previous_question}\n"
        f"Follow-up question: {normalized_query}"
    )


def retrieve_documents(
    query: str,
    history: list[dict[str, str]] | None = None,
) -> list[Document]:
    """Return only retrieved chunks meeting the configured relevance floor."""

    retrieval_query = build_retrieval_query(query, history)
    if not retrieval_query:
        return []

    results = get_vector_store().similarity_search_with_relevance_scores(
        retrieval_query,
        k=settings.RAG_RETRIEVAL_K,
    )
    documents = [
        document
        for document, score in results
        if math.isfinite(score) and score >= settings.RAG_MIN_RELEVANCE_SCORE
    ]

    logger.info(
        "RAG retrieval retained %d of %d candidate chunks",
        len(documents),
        len(results),
    )
    return documents
