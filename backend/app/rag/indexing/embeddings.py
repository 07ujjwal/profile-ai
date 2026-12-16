
from functools import lru_cache
import logging

from langchain_huggingface import HuggingFaceEmbeddings

from app.core.config import settings


logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def get_embedding_model():

    logger.info("Loading embedding model %s", settings.EMBEDDING_MODEL)

    model_kwargs = {
        "device": "cpu",
    }
    if settings.HF_TOKEN:
        model_kwargs["token"] = settings.HF_TOKEN.get_secret_value()

    embedding_model = HuggingFaceEmbeddings(
        model_name=settings.EMBEDDING_MODEL,
        model_kwargs=model_kwargs,
        encode_kwargs={
            "normalize_embeddings": True,
        },
    )

    logger.info("Embedding model loaded successfully.")

    return embedding_model
