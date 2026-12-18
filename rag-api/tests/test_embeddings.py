import unittest
from unittest.mock import patch

from rag_api.embeddings import embed_texts


class FakeEmbeddingModel:
    def __init__(self, vectors: list[list[float]]) -> None:
        self.vectors = vectors

    def embed(self, texts: list[str]):
        self.texts = texts
        yield from self.vectors


class EmbeddingTests(unittest.TestCase):
    def test_embeddings_are_normalized_and_keep_input_order(self) -> None:
        model = FakeEmbeddingModel([[3.0, 4.0, 0.0], [0.0, 0.0, 2.0]])

        with (
            patch("rag_api.embeddings.settings.EMBEDDING_DIMENSIONS", 3),
            patch("rag_api.embeddings.get_embedding_model", return_value=model),
        ):
            vectors = embed_texts(["first", "second"])

        self.assertEqual(model.texts, ["first", "second"])
        for actual, expected in zip(vectors, ([0.6, 0.8, 0.0], [0.0, 0.0, 1.0])):
            for actual_value, expected_value in zip(actual, expected):
                self.assertAlmostEqual(actual_value, expected_value)
        for vector in vectors:
            norm = sum(value * value for value in vector) ** 0.5
            self.assertAlmostEqual(norm, 1.0, places=6)

    def test_embedding_dimension_mismatch_is_reported(self) -> None:
        model = FakeEmbeddingModel([[1.0, 0.0]])

        with (
            patch("rag_api.embeddings.settings.EMBEDDING_DIMENSIONS", 3),
            patch("rag_api.embeddings.get_embedding_model", return_value=model),
            self.assertRaisesRegex(RuntimeError, "unexpected number of dimensions"),
        ):
            embed_texts(["question"])
