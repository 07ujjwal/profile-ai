from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.admin_auth import require_admin_csrf
from app.schemas.experience import (
    ExperienceCreate,
    ExperienceUpdate,
    ExperienceResponse
)
from app.services import experience_service


router = APIRouter(
    prefix="/experience",
    tags=["Experience"]
)


# CREATE
@router.post(
    "/",
    response_model=ExperienceResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_csrf)],
)
def create_experience(
    data: ExperienceCreate,
    db: Session = Depends(get_db)
):
    return experience_service.create_experience(db, data)


# GET ALL
@router.get("/", response_model=list[ExperienceResponse])
def get_experiences(db: Session = Depends(get_db)):
    return experience_service.get_experiences(db)


# GET BY ID
@router.get("/{experience_id}", response_model=ExperienceResponse)
def get_experience(
    experience_id: int,
    db: Session = Depends(get_db)
):
    experience = experience_service.get_experience_by_id(
        db, experience_id
    )

    if not experience:
        raise HTTPException(status_code=404, detail="Experience not found")

    return experience


# UPDATE
@router.put(
    "/{experience_id}",
    response_model=ExperienceResponse,
    dependencies=[Depends(require_admin_csrf)],
)
def update_experience(
    experience_id: int,
    data: ExperienceUpdate,
    db: Session = Depends(get_db)
):
    experience = experience_service.get_experience_by_id(
        db, experience_id
    )

    if not experience:
        raise HTTPException(status_code=404, detail="Experience not found")

    return experience_service.update_experience(db, experience, data)


# DELETE
@router.delete(
    "/{experience_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_csrf)],
)
def delete_experience(
    experience_id: int,
    db: Session = Depends(get_db)
):
    experience = experience_service.get_experience_by_id(
        db, experience_id
    )

    if not experience:
        raise HTTPException(status_code=404, detail="Experience not found")

    experience_service.delete_experience(db, experience)

    return None