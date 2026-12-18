from functools import lru_cache
import math
import os
from pathlib import Path
from tempfile import gettempdir

import numpy as np

from rag_api.settings import settings


# --------------------------------------------------
# Writable cache configuration (Vercel / Serverless)
# --------------------------------------------------

_CACHE_ROOT = Path(gettempdir()) / "profile-ai-rag"

_HUGGINGFACE_CACHE = _CACHE_ROOT / "huggingface"
_FASTEMBED_CACHE = _CACHE_ROOT / "fastembed"

# Ensure writable directories exist
for directory in (
    _CACHE_ROOT,
    _HUGGINGFACE_CACHE,
    _HUGGINGFACE_CACHE / "hub",
    _HUGGINGFACE_CACHE / "xet",
    _CACHE_ROOT / "xdg",
    _FASTEMBED_CACHE,
):
    directory.mkdir(parents=True, exist_ok=True)

# Set environment variables before importing FastEmbed
os.environ["HF_HOME"] = str(_HUGGINGFACE_CACHE)
os.environ["HF_HUB_CACHE"] = str(_HUGGINGFACE_CACHE / "hub")
os.environ["HF_XET_CACHE"] = str(_HUGGINGFACE_CACHE / "xet")
os.environ["XDG_CACHE_HOME"] = str(_CACHE_ROOT / "xdg")

from fastembed import TextEmbedding


# --------------------------------------------------
# Embedding Model Initialization
# --------------------------------------------------

@lru_cache(maxsize=1)
def get_embedding_model() -> TextEmbedding:
    return TextEmbedding(
        model_name=settings.EMBEDDING_MODEL,
        cache_dir=str(_FASTEMBED_CACHE),
        threads=1,
    )


# --------------------------------------------------
# Generate Embeddings
# --------------------------------------------------

def embed_texts(texts: list[str]) -> list[list[float]]:
    if not texts:
        return []

    vectors = np.asarray(
        list(get_embedding_model().embed(texts)),
        dtype=np.float32,
    )

    # Validate embedding output
    if vectors.ndim != 2 or vectors.shape[0] != len(texts):
        raise RuntimeError(
            "The embedding provider returned an invalid shape."
        )

    if vectors.shape[1] != settings.EMBEDDING_DIMENSIONS:
        raise RuntimeError(
            "The embedding provider returned an unexpected number of dimensions."
        )

    # L2 normalization
    normalized_vectors = []

    for vector in vectors:
        norm = float(np.linalg.norm(vector))

        if not math.isfinite(norm) or norm == 0:
            raise RuntimeError(
                "The embedding provider returned an invalid vector."
            )

        normalized_vectors.append(
            (vector / norm).astype(float).tolist()
        )

    return normalized_vectors
