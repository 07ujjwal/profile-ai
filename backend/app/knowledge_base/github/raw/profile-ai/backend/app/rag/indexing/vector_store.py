
from pathlib import Path

import chromadb
from langchain_chroma import Chroma

from app.core.config import settings
from app.rag.indexing.embeddings import get_embedding_model


COLLECTION_NAME = "portfolio_knowledge"


def get_chroma_client():

    # Resolve the storage directory relative to backend
    persist_directory = Path(
        settings.CHROMA_PERSIST_DIRECTORY
    )

    if not persist_directory.is_absolute():

        backend_directory = (
            Path(__file__).resolve().parents[2]
        )

        persist_directory = (
            backend_directory / persist_directory
        )

    persist_directory.mkdir(
        parents=True,
        exist_ok=True,
    )

    client = chromadb.PersistentClient(
        path=str(persist_directory)
    )

    return client


def get_vector_store(recreate=False):

    client = get_chroma_client()

    # Full rebuild for Release 1
    if recreate:

        try:

            client.delete_collection(
                name=COLLECTION_NAME
            )

            print("Previous ChromaDB collection deleted.")

        except Exception:

            print(
                "No previous collection found. "
                "Creating a new collection."
            )

    embedding_model = get_embedding_model()

    vector_store = Chroma(
        client=client,
        collection_name=COLLECTION_NAME,
        embedding_function=embedding_model,
        collection_metadata={
            "hnsw:space": "cosine"
        },
    )

    print("ChromaDB vector store initialized.")

    return vector_store
