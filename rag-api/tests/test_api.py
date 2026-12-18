from unittest.mock import patch
import unittest
import os

from fastapi import HTTPException
from fastapi.testclient import TestClient
from pydantic import SecretStr

os.environ["FRONTEND_ORIGINS"] = "http://localhost:3000"

from rag_api.main import (
    ChatRequest,
    app,
    chat,
    require_rag_admin_token,
)


class RagApiTests(unittest.TestCase):
    def test_chat_cors_preflight_allows_configured_frontend_origin(self) -> None:
        response = TestClient(app).options(
            "/api/chat",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://localhost:3000",
        )

    def test_chat_cors_rejects_unconfigured_frontend_origin(self) -> None:
        response = TestClient(app).options(
            "/api/chat",
            headers={
                "Origin": "https://unconfigured.example",
                "Access-Control-Request-Method": "POST",
            },
        )

        self.assertEqual(response.status_code, 400)
        self.assertNotIn("access-control-allow-origin", response.headers)

    def test_ingestion_authentication_uses_configured_token(self) -> None:
        with patch(
            "rag_api.main.settings.RAG_API_TOKEN",
            SecretStr("admin-secret"),
        ):
            require_rag_admin_token("Bearer admin-secret")

            with self.assertRaises(HTTPException) as error:
                require_rag_admin_token("Bearer wrong-secret")

        self.assertEqual(error.exception.status_code, 401)

    def test_chat_persists_both_messages_and_returns_session_id(self) -> None:
        with (
            patch("rag_api.main.PortfolioApiClient") as client_factory,
            patch(
                "rag_api.main.generate_answer",
                return_value="A grounded answer.",
            ),
        ):
            portfolio = client_factory.return_value
            portfolio.get_conversation.return_value = []
            response = chat(
                ChatRequest(question="What projects are listed?")
            )

        self.assertTrue(response.session_id)
        self.assertEqual(response.answer, "A grounded answer.")
        self.assertEqual(portfolio.save_message.call_count, 2)
        portfolio.close.assert_called_once()
