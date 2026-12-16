
from datetime import date

from sqlalchemy import Date, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class Education(Base):
    __tablename__ = "education"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    institution: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    degree: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    field_of_study: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    start_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    end_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    grade: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
