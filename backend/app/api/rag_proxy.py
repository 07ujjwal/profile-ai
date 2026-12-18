import logging

import httpx
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.admin_auth import require_admin_csrf
from app.core.config import settings


logger = logging.getLogger(__name__)
router = APIRouter(tags=["RAG administration"])
PROXY_TIMEOUT_SECONDS = 270.0


def _call_rag_api(path: str) -> dict:
    if not settings.RAG_API_URL or not settings.RAG_API_TOKEN:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The separate RAG API is not configured.",
        )

    url = f"{settings.RAG_API_URL.rstrip('/')}{path}"
    token = settings.RAG_API_TOKEN.get_secret_value()
    try:
        response = httpx.post(
            url,
            headers={"Authorization": f"Bearer {token}"},
            timeout=PROXY_TIMEOUT_SECONDS,
        )
    except httpx.RequestError as error:
        logger.exception("Could not reach the RAG API.")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The RAG API could not be reached.",
        ) from error

    try:
        body = response.json() if response.content else {}
    except ValueError:
        body = {}

    if not response.is_success:
        detail = (
            body.get("detail")
            if isinstance(body, dict)
            else None
        )
        raise HTTPException(
            status_code=response.status_code,
            detail=detail or "The RAG API rejected the request.",
        )
    if not isinstance(body, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The RAG API returned an invalid response.",
        )
    return body


@router.post(
    "/api/knowledge-base/ingest",
    dependencies=[Depends(require_admin_csrf)],
)
def rebuild_knowledge_base():
    return _call_rag_api("/api/knowledge-base/ingest")


@router.post(
    "/api/github/ingest",
    dependencies=[Depends(require_admin_csrf)],
)
def ingest_github_repositories():
    return _call_rag_api("/api/github/ingest")
