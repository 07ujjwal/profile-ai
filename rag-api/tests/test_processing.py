from unittest.mock import Mock, patch
import unittest

import httpx

from rag_api.github import (
    GitHubRateLimitError,
    GitHubRepositoryLoader,
    _raise_for_status,
)
from rag_api.processing import (
    format_portfolio_record,
    load_knowledge_base,
    split_documents,
)
from rag_api.types import RagDocument
from rag_api.vector_store import build_retrieval_query


class ProcessingTests(unittest.TestCase):
    def test_github_rate_limit_is_classified_separately_from_other_forbidden_errors(
        self,
    ) -> None:
        rate_limited = httpx.Response(
            403,
            json={"message": "API rate limit exceeded"},
            request=httpx.Request("GET", "https://api.github.com/repos/example/repo"),
        )
        forbidden = httpx.Response(
            403,
            json={"message": "Resource not accessible"},
            headers={"X-RateLimit-Remaining": "49"},
            request=httpx.Request("GET", "https://api.github.com/repos/example/repo"),
        )

        with self.assertRaises(GitHubRateLimitError):
            _raise_for_status(rate_limited)
        with self.assertRaises(httpx.HTTPStatusError):
            _raise_for_status(forbidden)

    def test_load_knowledge_base_skips_legacy_pdf_without_stored_bytes(self) -> None:
        response = httpx.Response(
            409,
            request=httpx.Request(
                "GET",
                "http://portfolio/api/internal/rag/documents/1/content",
            ),
        )
        failure = httpx.HTTPStatusError(
            "Conflict",
            request=response.request,
            response=response,
        )
        portfolio = Mock()
        portfolio.get_portfolio_records.return_value = {"projects": [], "skills": []}
        portfolio.get_uploaded_documents.return_value = [
            {"id": 1, "filename": "legacy.pdf", "title": "Legacy"}
        ]
        portfolio.get_document_content.side_effect = failure

        with patch("rag_api.processing.GitHubRepositoryLoader") as loader_factory:
            loader_factory.return_value.load.return_value = []
            documents, warnings = load_knowledge_base(portfolio)

        self.assertTrue(
            any(document.metadata["source_type"] == "profile" for document in documents)
        )
        self.assertEqual(len(warnings), 1)
        self.assertIn("legacy.pdf", warnings[0])

    def test_load_knowledge_base_skips_github_when_rate_limited(self) -> None:
        portfolio = Mock()
        portfolio.get_portfolio_records.return_value = {"projects": [], "skills": []}
        portfolio.get_uploaded_documents.return_value = []

        with patch("rag_api.processing.GitHubRepositoryLoader") as loader_factory:
            loader_factory.return_value.load.side_effect = GitHubRateLimitError(
                "GitHub API rate limit exceeded."
            )
            documents, warnings = load_knowledge_base(portfolio)

        self.assertTrue(
            any(document.metadata["source_type"] == "profile" for document in documents)
        )
        self.assertEqual(len(warnings), 1)
        self.assertIn("GITHUB_TOKEN", warnings[0])
        loader_factory.return_value.close.assert_called_once()

    def test_format_portfolio_record_keeps_labeled_fields(self) -> None:
        content = format_portfolio_record(
            "projects",
            {
                "title": "Portfolio AI",
                "skills": ["FastAPI", "PostgreSQL"],
                "featured": True,
                "internal_value": "not indexed",
            },
        )

        self.assertIn("Project: Portfolio AI", content)
        self.assertIn("Technologies: FastAPI, PostgreSQL", content)
        self.assertIn("Featured: Yes", content)
        self.assertNotIn("not indexed", content)

    def test_split_documents_respects_chunk_size_and_overlaps(self) -> None:
        text = "a" * 1500
        chunks = split_documents(
            [RagDocument(page_content=text, metadata={"source": "test"})],
            chunk_size=1000,
            chunk_overlap=200,
        )

        self.assertEqual(
            [len(chunk.page_content) for chunk in chunks],
            [1000, 700],
        )
        self.assertEqual(
            chunks[0].page_content[-200:],
            chunks[1].page_content[:200],
        )
        self.assertEqual(chunks[1].metadata["source"], "test")

    def test_github_loader_excludes_secrets_and_generated_files(self) -> None:
        should_include = GitHubRepositoryLoader._should_include

        self.assertTrue(should_include("src/main.py", 100))
        self.assertFalse(should_include(".env", 100))
        self.assertFalse(should_include("src/private_key.py", 100))
        self.assertFalse(should_include("node_modules/pkg/index.js", 100))
        self.assertFalse(should_include("src/large.py", 1_000_001))

    def test_follow_up_query_includes_previous_user_question(self) -> None:
        query = build_retrieval_query(
            "What technologies did they use?",
            [
                {"role": "user", "content": "Tell me about Portfolio AI."},
                {"role": "assistant", "content": "It is an AI portfolio."},
            ],
        )

        self.assertIn("Tell me about Portfolio AI.", query)
        self.assertIn("What technologies did they use?", query)

    def test_standalone_query_is_not_changed(self) -> None:
        query = "Which projects use FastAPI?"

        self.assertEqual(build_retrieval_query(query, []), query)
