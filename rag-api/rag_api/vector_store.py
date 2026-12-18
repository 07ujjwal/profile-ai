import logging
import re
from typing import Any

from rag_api.embeddings import embed_texts
from rag_api.portfolio_client import PortfolioApiClient
from rag_api.processing import load_knowledge_base, split_documents
from rag_api.settings import settings
from rag_api.types import RagDocument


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


def rebuild_index(portfolio: PortfolioApiClient) -> dict[str, Any]:
    documents, warnings = load_knowledge_base(portfolio)
    if not documents:
        raise ValueError("No documents were returned by the portfolio API.")

    chunks = split_documents(documents)
    if not chunks:
        raise ValueError("No chunks were generated from the source documents.")

    index_id = portfolio.create_index()
    activated = False
    try:
        batch_size = settings.EMBEDDING_BATCH_SIZE
        for start in range(0, len(chunks), batch_size):
            batch = chunks[start : start + batch_size]
            embeddings = embed_texts(
                [document.page_content for document in batch]
            )
            portfolio.add_chunks(
                index_id,
                [
                    {
                        "content": document.page_content,
                        "metadata": document.metadata,
                        "embedding": embedding,
                    }
                    for document, embedding in zip(batch, embeddings)
                ],
            )

        activation = portfolio.activate_index(index_id)
        activated = True
    except Exception:
        if not activated:
            try:
                portfolio.discard_index(index_id)
            except Exception:
                logger.exception("Could not discard incomplete RAG index %s.", index_id)
        raise

    logger.info(
        "Activated RAG index %s with %d vectors from %d source documents",
        index_id,
        activation["vectors_stored"],
        len(documents),
    )
    return {
        "status": "success",
        "documents_loaded": len(documents),
        "chunks_generated": len(chunks),
        "vectors_stored": activation["vectors_stored"],
        "message": "RAG index rebuilt and activated.",
        "warnings": warnings,
    }


def retrieve_documents(
    portfolio: PortfolioApiClient,
    query: str,
    history: list[dict[str, str]] | None = None,
) -> list[tuple[RagDocument, float]]:
    retrieval_query = build_retrieval_query(query, history)
    if not retrieval_query:
        return []

    query_embedding = embed_texts([retrieval_query])[0]
    matches = portfolio.search(
        query_embedding,
        top_k=settings.RAG_RETRIEVAL_K,
        min_similarity=settings.RAG_MIN_RELEVANCE_SCORE,
    )
    return [
        (
            RagDocument(
                page_content=match["content"],
                metadata=match.get("metadata") or {},
            ),
            float(match["similarity"]),
        )
        for match in matches
    ]
