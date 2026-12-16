from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.certification import Certification
from app.schemas.certification import (
    CertificationCreate,
    CertificationUpdate,
)


def create_certification(db: Session, data: CertificationCreate):
    certification = Certification(**data.model_dump())

    db.add(certification)
    db.commit()
    db.refresh(certification)

    return certification


def get_certifications(db: Session):
    query = select(Certification).order_by(
        Certification.issue_date.desc()
    )

    return list(db.scalars(query).all())


def get_certification_by_id(db: Session, certification_id: int):
    return db.get(Certification, certification_id)


def update_certification(
    db: Session,
    certification: Certification,
    data: CertificationUpdate,
):
    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(certification, field, value)

    db.commit()
    db.refresh(certification)

    return certification


def delete_certification(db: Session, certification: Certification):
    db.delete(certification)
    db.commit()