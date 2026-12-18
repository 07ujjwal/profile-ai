import hmac
import math
import uuid
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session, selectinload
from starlette.responses import Response

from app.core.config import settings
from app.db.database import get_db
from app.models.certification import Certification
from app.models.document import Document
from app.models.education import Education
from app.models.experience import Experience
from app.models.project import Project
from app.models.rag import (
    RagActiveIndex,
    RagChatMessage,
    RagChunk,
    RagIndex,
)
from app.models.skill import Skill


router = APIRouter(
    prefix="/api/internal/rag",
    tags=["Internal RAG"],
)


def require_internal_api_token(
    authorization: str | None = Header(default=None),
) -> None:
    configured_token = settings.PORTFOLIO_INTERNAL_API_TOKEN
    if configured_token is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Internal RAG API authentication is not configured.",
        )

    expected = configured_token.get_secret_value()
    supplied = authorization.removeprefix("Bearer ").strip() if authorization else ""
    if not supplied or not hmac.compare_digest(supplied, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Internal API authentication is required.",
        )


class RagChunkInput(BaseModel):
    content: str = Field(min_length=1, max_length=4000)
    metadata: dict[str, str | int | float | bool | None]
    embedding: list[float]

    @field_validator("embedding")
    @classmethod
    def validate_embedding(cls, embedding: list[float]) -> list[float]:
        if len(embedding) != settings.RAG_EMBEDDING_DIMENSIONS:
            raise ValueError("Embedding has an unexpected number of dimensions.")
        if not all(math.isfinite(value) for value in embedding):
            raise ValueError("Embedding values must be finite.")
        return embedding


class RagChunkBatch(BaseModel):
    chunks: list[RagChunkInput] = Field(min_length=1, max_length=20)


class RagSearchRequest(BaseModel):
    embedding: list[float]
    top_k: int = Field(default=12, ge=1, le=20)
    min_similarity: float = Field(default=0.15, ge=0.0, le=1.0)

    @field_validator("embedding")
    @classmethod
    def validate_embedding(cls, embedding: list[float]) -> list[float]:
        if len(embedding) != settings.RAG_EMBEDDING_DIMENSIONS:
            raise ValueError("Embedding has an unexpected number of dimensions.")
        if not all(math.isfinite(value) for value in embedding):
            raise ValueError("Embedding values must be finite.")
        return embedding


class RagChatMessageInput(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


def _check_path_index(db: Session, index_id: str) -> RagIndex:
    try:
        uuid.UUID(index_id)
    except ValueError as error:
        raise HTTPException(status_code=400, detail="Invalid index ID.") from error

    rag_index = db.get(RagIndex, index_id)
    if rag_index is None:
        raise HTTPException(status_code=404, detail="RAG index not found.")
    return rag_index


@router.get(
    "/portfolio",
    dependencies=[Depends(require_internal_api_token)],
)
def get_rag_portfolio_records(
    db: Session = Depends(get_db),
) -> dict[str, list[dict[str, object]]]:
    projects = db.scalars(
        select(Project)
        .options(selectinload(Project.skills))
        .order_by(Project.display_order, Project.id)
    ).all()
    skills = db.scalars(
        select(Skill).order_by(Skill.display_order, Skill.id)
    ).all()
    experience = db.scalars(
        select(Experience)
        .options(selectinload(Experience.skills))
        .order_by(Experience.display_order, Experience.id)
    ).all()
    education = db.scalars(
        select(Education).order_by(Education.id)
    ).all()
    certifications = db.scalars(
        select(Certification).order_by(Certification.id)
    ).all()

    return {
        "projects": [
            {
                "id": record.id,
                "title": record.title,
                "summary": record.summary,
                "description": record.description,
                "repository_url": record.repository_url,
                "live_url": record.live_url,
                "featured": record.featured,
                "status": record.status,
                "skills": [skill.name for skill in record.skills],
            }
            for record in projects
        ],
        "skills": [
            {
                "id": record.id,
                "name": record.name,
                "category": record.category,
                "proficiency": record.proficiency,
            }
            for record in skills
        ],
        "experience": [
            {
                "id": record.id,
                "company": record.company,
                "role": record.role,
                "location": record.location,
                "employment_type": record.employment_type,
                "start_date": record.start_date,
                "end_date": record.end_date,
                "is_current": record.is_current,
                "description": record.description,
                "skills": [skill.name for skill in record.skills],
            }
            for record in experience
        ],
        "education": [
            {
                "id": record.id,
                "institution": record.institution,
                "degree": record.degree,
                "field_of_study": record.field_of_study,
                "start_date": record.start_date,
                "end_date": record.end_date,
                "grade": record.grade,
                "description": record.description,
            }
            for record in education
        ],
        "certifications": [
            {
                "id": record.id,
                "name": record.name,
                "issuer": record.issuer,
                "credential_id": record.credential_id,
                "credential_url": record.credential_url,
                "issue_date": record.issue_date,
                "expiry_date": record.expiry_date,
            }
            for record in certifications
        ],
    }


@router.get(
    "/documents",
    dependencies=[Depends(require_internal_api_token)],
)
def list_rag_documents(db: Session = Depends(get_db)):
    documents = db.scalars(
        select(Document)
        .where(Document.status.in_(["pending", "completed"]))
        .order_by(Document.id.asc())
    ).all()
    return [
        {
            "id": document.id,
            "title": document.title,
            "filename": document.filename,
            "file_size": document.file_size,
        }
        for document in documents
    ]


@router.get(
    "/documents/{document_id}/content",
    dependencies=[Depends(require_internal_api_token)],
)
def get_rag_document_content(
    document_id: int,
    db: Session = Depends(get_db),
):
    document = db.get(Document, document_id)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    content = document.file_data
    if content is None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"{document.filename} is stored on the old local filesystem. "
                "Re-upload it through the admin panel before rebuilding the RAG index."
            ),
        )
    return Response(content=content, media_type="application/pdf")


@router.post(
    "/indexes",
    dependencies=[Depends(require_internal_api_token)],
)
def create_rag_index(db: Session = Depends(get_db)):
    index_id = str(uuid.uuid4())
    db.add(
        RagIndex(
            id=index_id,
            created_at=datetime.now(timezone.utc),
        )
    )
    db.commit()
    return {"index_id": index_id}


@router.post(
    "/indexes/{index_id}/chunks",
    dependencies=[Depends(require_internal_api_token)],
)
def add_rag_chunks(
    index_id: str,
    payload: RagChunkBatch,
    db: Session = Depends(get_db),
):
    rag_index = _check_path_index(db, index_id)
    active_index = db.get(RagActiveIndex, 1)
    if active_index and active_index.index_id == rag_index.id:
        raise HTTPException(
            status_code=409,
            detail="The active RAG index cannot receive new chunks.",
        )

    db.add_all(
        [
            RagChunk(
                index_id=rag_index.id,
                content=chunk.content,
                chunk_metadata=chunk.metadata,
                embedding=chunk.embedding,
            )
            for chunk in payload.chunks
        ]
    )
    db.commit()
    return {"chunks_stored": len(payload.chunks)}


@router.post(
    "/indexes/{index_id}/activate",
    dependencies=[Depends(require_internal_api_token)],
)
def activate_rag_index(
    index_id: str,
    db: Session = Depends(get_db),
):
    rag_index = _check_path_index(db, index_id)
    chunk_count = db.scalar(
        select(func.count()).select_from(RagChunk).where(
            RagChunk.index_id == rag_index.id
        )
    )
    if not chunk_count:
        raise HTTPException(
            status_code=400,
            detail="Cannot activate an empty RAG index.",
        )

    active_index = db.get(RagActiveIndex, 1)
    if active_index is None:
        db.add(RagActiveIndex(id=1, index_id=rag_index.id))
    else:
        active_index.index_id = rag_index.id

    db.flush()
    db.execute(delete(RagChunk).where(RagChunk.index_id != rag_index.id))
    db.execute(delete(RagIndex).where(RagIndex.id != rag_index.id))
    db.commit()
    return {"index_id": rag_index.id, "vectors_stored": chunk_count}


@router.delete(
    "/indexes/{index_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_internal_api_token)],
)
def discard_rag_index(
    index_id: str,
    db: Session = Depends(get_db),
):
    rag_index = _check_path_index(db, index_id)
    active_index = db.get(RagActiveIndex, 1)
    if active_index and active_index.index_id == rag_index.id:
        raise HTTPException(
            status_code=409,
            detail="The active RAG index cannot be discarded.",
        )
    db.delete(rag_index)
    db.commit()


@router.post(
    "/search",
    dependencies=[Depends(require_internal_api_token)],
)
def search_rag_chunks(
    payload: RagSearchRequest,
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(
            RagChunk.content,
            RagChunk.chunk_metadata,
            RagChunk.embedding,
        )
        .join(RagActiveIndex, RagChunk.index_id == RagActiveIndex.index_id)
        .where(RagActiveIndex.id == 1)
    ).all()

    matches = []
    for content, metadata, embedding in rows:
        if len(embedding) != len(payload.embedding):
            continue
        score = sum(
            query_value * stored_value
            for query_value, stored_value in zip(
                payload.embedding,
                embedding,
            )
        )
        if math.isfinite(score) and score >= payload.min_similarity:
            matches.append(
                {
                    "content": content,
                    "metadata": metadata,
                    "similarity": score,
                }
            )

    matches.sort(key=lambda result: result["similarity"], reverse=True)
    return {"documents": matches[: payload.top_k]}


@router.get(
    "/conversations/{session_id}",
    dependencies=[Depends(require_internal_api_token)],
)
def get_rag_conversation(
    session_id: str,
    limit: int = Query(default=10, ge=1, le=40),
    db: Session = Depends(get_db),
):
    messages = db.scalars(
        select(RagChatMessage)
        .where(RagChatMessage.session_id == session_id)
        .order_by(RagChatMessage.id.desc())
        .limit(limit)
    ).all()
    return [
        {"role": message.role, "content": message.content}
        for message in reversed(messages)
    ]


@router.post(
    "/conversations/{session_id}/messages",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_internal_api_token)],
)
def save_rag_message(
    session_id: str,
    payload: RagChatMessageInput,
    db: Session = Depends(get_db),
):
    if not session_id or len(session_id) > 100:
        raise HTTPException(status_code=400, detail="Invalid session ID.")
    db.add(
        RagChatMessage(
            session_id=session_id,
            role=payload.role,
            content=payload.content,
            created_at=datetime.now(timezone.utc),
        )
    )
    db.commit()
    return {"status": "saved"}
