
from langchain_huggingface import HuggingFaceEmbeddings

from app.core.config import settings


def get_embedding_model():

    print("Loading embedding model...")

    embedding_model = HuggingFaceEmbeddings(
        model_name=settings.EMBEDDING_MODEL,
        model_kwargs={
            "device": "cpu",
        },
        encode_kwargs={
            "normalize_embeddings": True,
        },
    )

    print("Embedding model loaded successfully.")

    return embedding_model
