
import hashlib
import uuid

from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.document import Document


def upload_document(
    db: Session,
    title: str,
    filename: str,
    file_content: bytes,
):
    """Save a PDF and create its database metadata."""

    checksum = hashlib.sha256(file_content).hexdigest()

    # Avoid storing duplicate PDFs
    existing = db.scalar(
        select(Document).where(Document.checksum == checksum)
    )

    if existing:
        raise ValueError("This document has already been uploaded.")

    stored_filename = f"{uuid.uuid4().hex}.pdf"
    document = Document(
        title=title,
        filename=filename,
        stored_filename=stored_filename,
        file_path=f"postgresql://documents/{stored_filename}",
        file_url=None,
        file_data=file_content,
        file_type="application/pdf",
        file_size=len(file_content),
        checksum=checksum,
        status="pending",
        uploaded_at=datetime.now(timezone.utc),
    )

    try:
        db.add(document)
        db.commit()
        db.refresh(document)
        return document
    except Exception:
        db.rollback()
        raise


def get_documents(db: Session):
    query = select(Document).order_by(Document.uploaded_at.desc())
    return list(db.scalars(query).all())


def get_document_by_id(db: Session, document_id: int):
    return db.get(Document, document_id)


def delete_document(db: Session, document: Document):
    """Delete the PDF bytes and metadata from PostgreSQL."""
    try:
        db.delete(document)
        db.commit()
    except Exception:
        db.rollback()
        raise
