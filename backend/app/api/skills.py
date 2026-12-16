
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.database import get_db
from app.core.admin_auth import require_admin_csrf
from app.schemas.skill import SkillCreate, SkillUpdate, SkillResponse
from app.services import skill_service


router = APIRouter(
    prefix="/skills",
    tags=["Skills"],
)


# CREATE SKILL
@router.post(
    "/",
    response_model=SkillResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_csrf)],
)
def create_skill(
    skill_data: SkillCreate,
    db: Session = Depends(get_db),
):
    existing = skill_service.get_skill_by_name(db, skill_data.name)

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Skill already exists.",
        )

    try:
        return skill_service.create_skill(db, skill_data)
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Skill conflicts with an existing database record.",
        )


# GET ALL SKILLS
@router.get("/", response_model=list[SkillResponse])
def get_skills(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=200),
    category: str | None = None,
    db: Session = Depends(get_db),
):
    return skill_service.get_skills(
        db=db,
        skip=skip,
        limit=limit,
        category=category,
    )


# GET SKILL BY ID
@router.get("/{skill_id}", response_model=SkillResponse)
def get_skill(
    skill_id: int,
    db: Session = Depends(get_db),
):
    skill = skill_service.get_skill_by_id(db, skill_id)

    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found.")

    return skill


# UPDATE SKILL
@router.put(
    "/{skill_id}",
    response_model=SkillResponse,
    dependencies=[Depends(require_admin_csrf)],
)
def update_skill(
    skill_id: int,
    skill_data: SkillUpdate,
    db: Session = Depends(get_db),
):
    skill = skill_service.get_skill_by_id(db, skill_id)

    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found.")

    if skill_data.name is not None:
        existing = skill_service.get_skill_by_name(db, skill_data.name)

        if existing and existing.id != skill_id:
            raise HTTPException(
                status_code=409,
                detail="Another skill already uses this name.",
            )

    try:
        return skill_service.update_skill(db, skill, skill_data)
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Skill update conflicts with an existing record.",
        )


# DELETE SKILL
@router.delete(
    "/{skill_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_csrf)],
)
def delete_skill(
    skill_id: int,
    db: Session = Depends(get_db),
):
    skill = skill_service.get_skill_by_id(db, skill_id)

    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found.")

    skill_service.delete_skill(db, skill)

    return None
