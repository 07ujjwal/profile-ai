from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.experience import Experience
from app.schemas.experience import ExperienceCreate, ExperienceUpdate


def create_experience(db: Session, data: ExperienceCreate):
    experience = Experience(**data.model_dump())

    db.add(experience)
    db.commit()
    db.refresh(experience)

    return experience


def get_experiences(db: Session):
    query = select(Experience).order_by(
        Experience.display_order,
        Experience.start_date.desc()
    )

    return list(db.scalars(query).all())


def get_experience_by_id(db: Session, experience_id: int):
    return db.get(Experience, experience_id)


def update_experience(
    db: Session,
    experience: Experience,
    data: ExperienceUpdate
):
    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(experience, field, value)

    db.commit()
    db.refresh(experience)

    return experience


def delete_experience(db: Session, experience: Experience):
    db.delete(experience)
    db.commit()