from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.education import Education
from app.schemas.education import EducationCreate, EducationUpdate


def create_education(db: Session, data: EducationCreate):
    education = Education(**data.model_dump())

    db.add(education)
    db.commit()
    db.refresh(education)

    return education


def get_educations(db: Session):
    query = select(Education).order_by(Education.id.desc())
    return list(db.scalars(query).all())


def get_education_by_id(db: Session, education_id: int):
    return db.get(Education, education_id)


def update_education(
    db: Session,
    education: Education,
    data: EducationUpdate,
):
    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(education, field, value)

    db.commit()
    db.refresh(education)

    return education


def delete_education(db: Session, education: Education):
    db.delete(education)
    db.commit()