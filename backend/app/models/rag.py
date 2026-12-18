from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Index, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class RagIndex(Base):
    __tablename__ = "rag_indexes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


class RagChunk(Base):
    __tablename__ = "rag_chunks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    index_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("rag_indexes.id", ondelete="CASCADE"),
        nullable=False,
    )
    content: Mapped[str] = mapped_column(Text, nullable=False)
    chunk_metadata: Mapped[dict] = mapped_column("metadata", JSON, nullable=False)
    embedding: Mapped[list[float]] = mapped_column(JSON, nullable=False)

    __table_args__ = (
        Index("ix_rag_chunks_index_id", "index_id"),
    )


class RagActiveIndex(Base):
    __tablename__ = "rag_active_index"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    index_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("rag_indexes.id", ondelete="CASCADE"),
        nullable=False,
    )


class RagChatMessage(Base):
    __tablename__ = "rag_chat_messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[str] = mapped_column(String(100), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_rag_chat_messages_session_created", "session_id", "created_at"),
    )
