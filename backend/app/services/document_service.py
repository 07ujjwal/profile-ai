
import hashlib
import uuid

from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.document import Document


# Store uploaded PDFs inside backend/uploads
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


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
    file_path = UPLOAD_DIR / stored_filename

    # Save PDF locally
    file_path.write_bytes(file_content)

    document = Document(
        title=title,
        filename=filename,
        stored_filename=stored_filename,
        file_path=str(file_path),
        file_url=None,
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
        file_path.unlink(missing_ok=True)
        raise


def get_documents(db: Session):
    query = select(Document).order_by(Document.uploaded_at.desc())
    return list(db.scalars(query).all())


def get_document_by_id(db: Session, document_id: int):
    return db.get(Document, document_id)


def delete_document(db: Session, document: Document):
    """Delete the PDF file and its metadata."""

    file_path = Path(document.file_path)

    try:
        db.delete(document)
        db.commit()
    except Exception:
        db.rollback()
        raise

    # Remove the physical file after successful database deletion
    if file_path.is_file() and file_path.parent == UPLOAD_DIR:
        file_path.unlink()
