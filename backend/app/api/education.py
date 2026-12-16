from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.admin_auth import require_admin_csrf
from app.schemas.education import (
    EducationCreate,
    EducationUpdate,
    EducationResponse,
)
from app.services import education_service


router = APIRouter(
    prefix="/education",
    tags=["Education"],
)


# CREATE
@router.post(
    "/",
    response_model=EducationResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_csrf)],
)
def create_education(
    data: EducationCreate,
    db: Session = Depends(get_db),
):
    return education_service.create_education(db, data)


# GET ALL
@router.get("/", response_model=list[EducationResponse])
def get_educations(db: Session = Depends(get_db)):
    return education_service.get_educations(db)


# GET BY ID
@router.get("/{education_id}", response_model=EducationResponse)
def get_education(
    education_id: int,
    db: Session = Depends(get_db),
):
    education = education_service.get_education_by_id(
        db, education_id
    )

    if not education:
        raise HTTPException(
            status_code=404,
            detail="Education record not found.",
        )

    return education


# UPDATE
@router.put(
    "/{education_id}",
    response_model=EducationResponse,
    dependencies=[Depends(require_admin_csrf)],
)
def update_education(
    education_id: int,
    data: EducationUpdate,
    db: Session = Depends(get_db),
):
    education = education_service.get_education_by_id(
        db, education_id
    )

    if not education:
        raise HTTPException(
            status_code=404,
            detail="Education record not found.",
        )

    return education_service.update_education(db, education, data)


# DELETE
@router.delete(
    "/{education_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_csrf)],
)
def delete_education(
    education_id: int,
    db: Session = Depends(get_db),
):
    education = education_service.get_education_by_id(
        db, education_id
    )

    if not education:
        raise HTTPException(
            status_code=404,
            detail="Education record not found.",
        )

    education_service.delete_education(db, education)

    return None