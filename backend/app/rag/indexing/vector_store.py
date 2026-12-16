"""Persistent Chroma access and safe knowledge-base index rebuilds."""

import logging
import os
from functools import lru_cache
from pathlib import Path
import uuid

import chromadb
from langchain_chroma import Chroma
from langchain_core.documents import Document

from app.core.config import settings
from app.rag.indexing.embeddings import get_embedding_model


logger = logging.getLogger(__name__)

COLLECTION_NAME = "portfolio_knowledge"
BUILD_COLLECTION_PREFIX = f"{COLLECTION_NAME}_build_"
ACTIVE_COLLECTION_FILE = ".portfolio_knowledge.active"


def get_persist_directory() -> Path:
    persist_directory = Path(settings.CHROMA_PERSIST_DIRECTORY)
    if not persist_directory.is_absolute():
        backend_directory = Path(__file__).resolve().parents[3]
        configured_directory = backend_directory / persist_directory
        legacy_directory = backend_directory / "app" / persist_directory
        if not configured_directory.exists() and legacy_directory.exists():
            persist_directory = legacy_directory
        else:
            persist_directory = configured_directory

    persist_directory.mkdir(parents=True, exist_ok=True)
    return persist_directory


def _active_collection_path() -> Path:
    return get_persist_directory() / ACTIVE_COLLECTION_FILE


def _read_active_collection() -> tuple[str, bool]:
    pointer_path = _active_collection_path()
    if not pointer_path.exists():
        return COLLECTION_NAME, True

    collection_name = pointer_path.read_text(encoding="utf-8").strip()
    if not collection_name.startswith(BUILD_COLLECTION_PREFIX):
        raise RuntimeError("The active RAG collection pointer is invalid.")

    return collection_name, False


def _publish_active_collection(collection_name: str) -> None:
    if not collection_name.startswith(BUILD_COLLECTION_PREFIX):
        raise ValueError("Only a completed build collection can be activated.")

    pointer_path = _active_collection_path()
    temporary_path = pointer_path.with_name(
        f"{pointer_path.name}.{uuid.uuid4().hex}.tmp"
    )
    try:
        temporary_path.write_text(collection_name, encoding="utf-8")
        os.replace(temporary_path, pointer_path)
    finally:
        temporary_path.unlink(missing_ok=True)


@lru_cache(maxsize=1)
def get_chroma_client():
    return chromadb.PersistentClient(path=str(get_persist_directory()))


def _create_vector_store(
    collection_name: str,
    *,
    create_if_not_exists: bool,
) -> Chroma:
    return Chroma(
        client=get_chroma_client(),
        collection_name=collection_name,
        embedding_function=get_embedding_model(),
        collection_metadata={"hnsw:space": "cosine"},
        collection_configuration={"hnsw": {"space": "cosine"}},
        create_collection_if_not_exists=create_if_not_exists,
    )


def get_vector_store() -> Chroma:
    collection_name, create_if_not_exists = _read_active_collection()
    return _create_vector_store(
        collection_name,
        create_if_not_exists=create_if_not_exists,
    )


def rebuild_vector_store(
    documents: list[Document],
    *,
    batch_size: int = 100,
) -> int:
    """Build a replacement collection and activate it only when complete."""

    if not documents:
        raise ValueError("Cannot build a RAG index from an empty document list.")
    if batch_size < 1:
        raise ValueError("batch_size must be greater than zero.")

    client = get_chroma_client()
    build_name = f"{BUILD_COLLECTION_PREFIX}{uuid.uuid4().hex}"
    vector_store = _create_vector_store(
        build_name,
        create_if_not_exists=True,
    )

    try:
        for start in range(0, len(documents), batch_size):
            vector_store.add_documents(
                documents=documents[start : start + batch_size]
            )

        vector_count = client.get_collection(name=build_name).count()
        if vector_count != len(documents):
            raise RuntimeError(
                "The staged RAG index did not store every document chunk."
            )

        _publish_active_collection(build_name)
    except Exception:
        try:
            client.delete_collection(name=build_name)
        except Exception:
            logger.exception(
                "Failed to clean up incomplete RAG build collection %s",
                build_name,
            )
        raise

    logger.info(
        "Activated RAG collection %s with %d chunks",
        build_name,
        vector_count,
    )
    return vector_count
