from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.admin_auth import require_admin_csrf
from app.schemas.certification import (
    CertificationCreate,
    CertificationUpdate,
    CertificationResponse,
)
from app.services import certification_service


router = APIRouter(
    prefix="/certifications",
    tags=["Certifications"],
)


# CREATE
@router.post(
    "/",
    response_model=CertificationResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_csrf)],
)
def create_certification(
    data: CertificationCreate,
    db: Session = Depends(get_db),
):
    return certification_service.create_certification(db, data)


# GET ALL
@router.get("/", response_model=list[CertificationResponse])
def get_certifications(db: Session = Depends(get_db)):
    return certification_service.get_certifications(db)


# GET BY ID
@router.get("/{certification_id}", response_model=CertificationResponse)
def get_certification(
    certification_id: int,
    db: Session = Depends(get_db),
):
    certification = certification_service.get_certification_by_id(
        db, certification_id
    )

    if not certification:
        raise HTTPException(
            status_code=404,
            detail="Certification not found.",
        )

    return certification


# UPDATE
@router.put(
    "/{certification_id}",
    response_model=CertificationResponse,
    dependencies=[Depends(require_admin_csrf)],
)
def update_certification(
    certification_id: int,
    data: CertificationUpdate,
    db: Session = Depends(get_db),
):
    certification = certification_service.get_certification_by_id(
        db, certification_id
    )

    if not certification:
        raise HTTPException(
            status_code=404,
            detail="Certification not found.",
        )

    return certification_service.update_certification(
        db, certification, data
    )


# DELETE
@router.delete(
    "/{certification_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_csrf)],
)
def delete_certification(
    certification_id: int,
    db: Session = Depends(get_db),
):
    certification = certification_service.get_certification_by_id(
        db, certification_id
    )

    if not certification:
        raise HTTPException(
            status_code=404,
            detail="Certification not found.",
        )

    certification_service.delete_certification(db, certification)

    return None