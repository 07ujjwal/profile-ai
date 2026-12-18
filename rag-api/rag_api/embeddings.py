from functools import lru_cache
import math
from pathlib import Path
from tempfile import gettempdir

from fastembed import TextEmbedding
import numpy as np

from rag_api.settings import settings


@lru_cache(maxsize=1)
def get_embedding_model() -> TextEmbedding:
    return TextEmbedding(
        model_name=settings.EMBEDDING_MODEL,
        cache_dir=str(Path(gettempdir()) / "fastembed_cache"),
        threads=1,
    )


def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []

    vectors = np.asarray(
        list(get_embedding_model().embed(texts)),
        dtype=np.float32,
    )

    if vectors.ndim != 2 or vectors.shape[0] != len(texts):
        raise RuntimeError("The embedding provider returned an invalid shape.")
    if vectors.shape[1] != settings.EMBEDDING_DIMENSIONS:
        raise RuntimeError(
            "The embedding provider returned an unexpected number of dimensions."
        )

    normalized_vectors = []
    for vector in vectors:
        norm = float(np.linalg.norm(vector))
        if not math.isfinite(norm) or norm == 0:
            raise RuntimeError("The embedding provider returned an invalid vector.")
        normalized_vectors.append((vector / norm).astype(float).tolist())

    return normalized_vectors
