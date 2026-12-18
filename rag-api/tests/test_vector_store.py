from unittest.mock import patch
import unittest

from rag_api.types import RagDocument
from rag_api.vector_store import rebuild_index


class FakePortfolioApi:
    def __init__(self) -> None:
        self.added_chunks = []
        self.activated = False
        self.discarded = []

    def create_index(self) -> str:
        return "index-1"

    def add_chunks(self, index_id: str, chunks: list[dict]) -> None:
        self.added_chunks.extend(chunks)

    def activate_index(self, index_id: str) -> dict:
        self.activated = True
        return {"vectors_stored": len(self.added_chunks)}

    def discard_index(self, index_id: str) -> None:
        self.discarded.append(index_id)


class VectorStoreTests(unittest.TestCase):
    def test_rebuild_activates_only_after_all_chunks_are_stored(self) -> None:
        portfolio = FakePortfolioApi()
        documents = [
            RagDocument(page_content="one source", metadata={"source": "test"})
        ]

        with (
            patch(
                "rag_api.vector_store.load_knowledge_base",
                return_value=(documents, []),
            ),
            patch(
                "rag_api.vector_store.embed_texts",
                return_value=[[0.0] * 384],
            ),
        ):
            result = rebuild_index(portfolio)

        self.assertEqual(result["status"], "success")
        self.assertEqual(result["vectors_stored"], 1)
        self.assertEqual(result["warnings"], [])
        self.assertTrue(portfolio.activated)
        self.assertEqual(portfolio.discarded, [])
        self.assertEqual(portfolio.added_chunks[0]["content"], "one source")

    def test_failed_rebuild_discards_staging_index_and_preserves_error(self) -> None:
        portfolio = FakePortfolioApi()
        documents = [
            RagDocument(page_content="one source", metadata={"source": "test"})
        ]
        failure = RuntimeError("embedding provider failed")

        with (
            patch(
                "rag_api.vector_store.load_knowledge_base",
                return_value=(documents, []),
            ),
            patch(
                "rag_api.vector_store.embed_texts",
                side_effect=failure,
            ),
        ):
            with self.assertRaisesRegex(
                RuntimeError,
                "embedding provider failed",
            ):
                rebuild_index(portfolio)

        self.assertEqual(portfolio.discarded, ["index-1"])
        self.assertFalse(portfolio.activated)
