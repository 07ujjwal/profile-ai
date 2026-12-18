"""HTTP integration with the separately deployed portfolio API."""

from urllib.parse import quote

import httpx

from rag_api.settings import settings


class PortfolioApiClient:
    def __init__(self) -> None:
        self._base_url = settings.PORTFOLIO_API_URL.rstrip("/")
        self._client = httpx.Client(timeout=60.0)

    def close(self) -> None:
        self._client.close()

    def _request(
        self,
        method: str,
        path: str,
        *,
        internal: bool = False,
        json: dict | None = None,
    ) -> httpx.Response:
        headers = {}
        if internal:
            token = settings.PORTFOLIO_INTERNAL_API_TOKEN
            if token is None:
                raise RuntimeError(
                    "PORTFOLIO_INTERNAL_API_TOKEN must be configured."
                )
            headers["Authorization"] = f"Bearer {token.get_secret_value()}"

        response = self._client.request(
            method,
            f"{self._base_url}{path}",
            headers=headers,
            json=json,
        )
        response.raise_for_status()
        return response

    def get_portfolio_records(self) -> dict[str, list[dict]]:
        return self._request(
            "GET",
            "/api/internal/rag/portfolio",
            internal=True,
        ).json()

    def get_uploaded_documents(self) -> list[dict]:
        return self._request(
            "GET",
            "/api/internal/rag/documents",
            internal=True,
        ).json()

    def get_document_content(self, document_id: int) -> bytes:
        return self._request(
            "GET",
            f"/api/internal/rag/documents/{document_id}/content",
            internal=True,
        ).content

    def create_index(self) -> str:
        result = self._request(
            "POST",
            "/api/internal/rag/indexes",
            internal=True,
        ).json()
        return str(result["index_id"])

    def add_chunks(self, index_id: str, chunks: list[dict]) -> None:
        encoded_id = quote(index_id, safe="")
        self._request(
            "POST",
            f"/api/internal/rag/indexes/{encoded_id}/chunks",
            internal=True,
            json={"chunks": chunks},
        )

    def activate_index(self, index_id: str) -> dict:
        encoded_id = quote(index_id, safe="")
        return self._request(
            "POST",
            f"/api/internal/rag/indexes/{encoded_id}/activate",
            internal=True,
        ).json()

    def discard_index(self, index_id: str) -> None:
        encoded_id = quote(index_id, safe="")
        self._request(
            "DELETE",
            f"/api/internal/rag/indexes/{encoded_id}",
            internal=True,
        )

    def search(
        self,
        embedding: list[float],
        *,
        top_k: int,
        min_similarity: float,
    ) -> list[dict]:
        result = self._request(
            "POST",
            "/api/internal/rag/search",
            internal=True,
            json={
                "embedding": embedding,
                "top_k": top_k,
                "min_similarity": min_similarity,
            },
        ).json()
        return result["documents"]

    def get_conversation(self, session_id: str) -> list[dict[str, str]]:
        encoded_id = quote(session_id, safe="")
        return self._request(
            "GET",
            f"/api/internal/rag/conversations/{encoded_id}",
            internal=True,
        ).json()

    def save_message(
        self,
        session_id: str,
        role: str,
        content: str,
    ) -> None:
        encoded_id = quote(session_id, safe="")
        self._request(
            "POST",
            f"/api/internal/rag/conversations/{encoded_id}/messages",
            internal=True,
            json={"role": role, "content": content},
        )
