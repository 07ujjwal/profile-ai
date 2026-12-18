from datetime import datetime, timezone

from sqlalchemy import BigInteger, DateTime, Integer, LargeBinary, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    filename: Mapped[str] = mapped_column(String(255), nullable=False)

    stored_filename: Mapped[str] = mapped_column(
        String(255), unique=True, nullable=False
    )

    file_path: Mapped[str] = mapped_column(String(1000), nullable=False)
    file_url: Mapped[str | None] = mapped_column(String(1000))
    file_data: Mapped[bytes | None] = mapped_column(LargeBinary)

    file_type: Mapped[str] = mapped_column(
        String(50), default="application/pdf", nullable=False
    )

    file_size: Mapped[int] = mapped_column(BigInteger, nullable=False)

    checksum: Mapped[str] = mapped_column(
        String(64), unique=True, nullable=False, index=True
    )

    status: Mapped[str] = mapped_column(
        String(30), default="pending", nullable=False
    )

    page_count: Mapped[int | None] = mapped_column(Integer)

    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    processed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    error_message: Mapped[str | None] = mapped_column(Text)