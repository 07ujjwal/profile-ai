import hmac
import logging
from typing import Any
from uuid import uuid4

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from rag_api.generation import generate_answer
from rag_api.portfolio_client import PortfolioApiClient
from rag_api.settings import parse_frontend_origins, settings
from rag_api.vector_store import rebuild_index


logger = logging.getLogger(__name__)

app = FastAPI(
    title="Profile AI RAG API",
    description="Independent chat and retrieval-augmented generation service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=parse_frontend_origins(settings.FRONTEND_ORIGINS),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    session_id: str | None = Field(default=None, max_length=100)


class ChatResponse(BaseModel):
    session_id: str
    question: str
    answer: str


def require_rag_admin_token(
    authorization: str | None = Header(default=None),
) -> None:
    configured_token = settings.RAG_API_TOKEN
    if configured_token is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="RAG administration is not configured.",
        )
    expected = configured_token.get_secret_value()
    supplied = (
        authorization.removeprefix("Bearer ").strip()
        if authorization
        else ""
    )
    if not supplied or not hmac.compare_digest(supplied, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="RAG administration authentication is required.",
        )


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "Profile AI RAG API", "status": "running"}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    session_id = request.session_id or str(uuid4())
    portfolio = PortfolioApiClient()
    try:
        history = portfolio.get_conversation(session_id)
        answer = generate_answer(
            portfolio,
            query=request.question,
            history=history,
        )
        portfolio.save_message(session_id, "user", request.question)
        portfolio.save_message(session_id, "assistant", answer)
        return ChatResponse(
            session_id=session_id,
            question=request.question,
            answer=answer,
        )
    except Exception as error:
        logger.exception("RAG chat request failed.")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY
            if isinstance(error, httpx.HTTPError)
            else status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The RAG service could not generate a response.",
        ) from error
    finally:
        portfolio.close()


@app.post(
    "/api/knowledge-base/ingest",
    dependencies=[Depends(require_rag_admin_token)],
)
def knowledge_base_ingest() -> dict[str, Any]:
    portfolio = PortfolioApiClient()
    try:
        return rebuild_index(portfolio)
    except Exception as error:
        logger.exception("RAG knowledge-base rebuild failed.")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY
            if isinstance(error, httpx.HTTPError)
            else status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The RAG knowledge base could not be rebuilt.",
        ) from error
    finally:
        portfolio.close()


@app.post(
    "/api/github/ingest",
    dependencies=[Depends(require_rag_admin_token)],
)
def github_ingest() -> dict[str, Any]:
    portfolio = PortfolioApiClient()
    try:
        return rebuild_index(portfolio)
    except Exception as error:
        logger.exception("RAG GitHub-source rebuild failed.")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY
            if isinstance(error, httpx.HTTPError)
            else status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The RAG knowledge base could not be rebuilt.",
        ) from error
    finally:
        portfolio.close()
