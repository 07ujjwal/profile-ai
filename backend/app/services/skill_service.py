
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.skill import Skill
from app.schemas.skill import SkillCreate, SkillUpdate


def create_skill(db: Session, skill_data: SkillCreate) -> Skill:
    """Create a new skill."""

    skill = Skill(**skill_data.model_dump())

    try:
        db.add(skill)
        db.commit()
        db.refresh(skill)
        return skill
    except IntegrityError:
        db.rollback()
        raise


def get_skills(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    category: str | None = None,
) -> list[Skill]:
    """Retrieve skills with optional category filtering."""

    query = select(Skill)

    if category:
        query = query.where(Skill.category == category)

    query = (
        query
        .order_by(Skill.display_order.asc(), Skill.name.asc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(query).all())


def get_skill_by_id(db: Session, skill_id: int) -> Skill | None:
    """Retrieve a skill by ID."""

    return db.get(Skill, skill_id)


def get_skill_by_name(db: Session, name: str) -> Skill | None:
    """Retrieve a skill by name."""

    query = select(Skill).where(Skill.name == name)
    return db.scalar(query)


def update_skill(
    db: Session,
    skill: Skill,
    skill_data: SkillUpdate,
) -> Skill:
    """Update supplied skill fields."""

    update_data = skill_data.model_dump(exclude_unset=True)

    try:
        for field, value in update_data.items():
            setattr(skill, field, value)

        db.commit()
        db.refresh(skill)
        return skill
    except IntegrityError:
        db.rollback()
        raise


def delete_skill(db: Session, skill: Skill) -> None:
    """Delete a skill."""

    db.delete(skill)
    db.commit()
