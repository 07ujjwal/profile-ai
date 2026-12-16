from sqlalchemy import Column, ForeignKey, Integer, Table
from app.db.database import Base

project_skills = Table(
    "project_skills",
    Base.metadata,
    Column(
        "project_id", Integer,
        ForeignKey("projects.id", ondelete="CASCADE"),
        primary_key=True
    ),
    Column(
        "skill_id", Integer,
        ForeignKey("skills.id", ondelete="CASCADE"),
        primary_key=True
    ),
)

experience_skills = Table(
    "experience_skills",
    Base.metadata,
    Column(
        "experience_id", Integer,
        ForeignKey("experience.id", ondelete="CASCADE"),
        primary_key=True
    ),
    Column(
        "skill_id", Integer,
        ForeignKey("skills.id", ondelete="CASCADE"),
        primary_key=True
    ),
)