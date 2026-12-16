from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base
from app.models.associations import project_skills, experience_skills


class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    proficiency: Mapped[str | None] = mapped_column(String(30))
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    projects = relationship(
        "Project",
        secondary=project_skills,
        back_populates="skills"
    )

    experiences = relationship(
        "Experience",
        secondary=experience_skills,
        back_populates="skills"
    )