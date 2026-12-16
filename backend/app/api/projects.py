
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.database import get_db
from app.core.admin_auth import require_admin_csrf
from app.schemas.project import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
)
from app.services import project_service

from app.schemas.project_skill import ProjectSkillAssign
from app.services import project_skill_service
from app.schemas.skill import SkillResponse


router = APIRouter(
    prefix="/projects",
    tags=["Projects"],
)


# --------------------------------------------------
# CREATE PROJECT
# --------------------------------------------------

@router.post(
    "/",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin_csrf)],
)
def create_project(
    project_data: ProjectCreate,
    db: Session = Depends(get_db),
):
    existing_project = project_service.get_project_by_slug(
        db, project_data.slug
    )

    if existing_project:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A project with this slug already exists.",
        )

    try:
        return project_service.create_project(db, project_data)
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Project could not be created due to a database constraint.",
        )


# --------------------------------------------------
# GET ALL PROJECTS
# --------------------------------------------------

@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    featured: bool | None = None,
    db: Session = Depends(get_db),
):
    return project_service.get_projects(
        db=db,
        skip=skip,
        limit=limit,
        featured=featured,
    )


# --------------------------------------------------
# GET PROJECT BY ID
# --------------------------------------------------

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
):
    project = project_service.get_project_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found.",
        )

    return project


# --------------------------------------------------
# UPDATE PROJECT
# --------------------------------------------------

@router.put(
    "/{project_id}",
    response_model=ProjectResponse,
    dependencies=[Depends(require_admin_csrf)],
)
def update_project(
    project_id: int,
    project_data: ProjectUpdate,
    db: Session = Depends(get_db),
):
    project = project_service.get_project_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found.",
        )

    if project_data.slug is not None:
        existing_project = project_service.get_project_by_slug(
            db, project_data.slug
        )

        if existing_project and existing_project.id != project_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Another project already uses this slug.",
            )

    try:
        return project_service.update_project(
            db, project, project_data
        )
    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Project update conflicts with an existing database record.",
        )


# --------------------------------------------------
# DELETE PROJECT
# --------------------------------------------------

@router.delete(
    "/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_admin_csrf)],
)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
):
    project = project_service.get_project_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found.",
        )

    project_service.delete_project(db, project)

    return None


# ASSIGN / REPLACE PROJECT SKILLS

@router.put(
    "/{project_id}/skills",
    response_model=list[SkillResponse],
    dependencies=[Depends(require_admin_csrf)],
)
def assign_project_skills(
    project_id: int,
    data: ProjectSkillAssign,
    db: Session = Depends(get_db),
):
    try:
        project = project_skill_service.assign_skills_to_project(
            db,
            project_id,
            data.skill_ids,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    return project.skills


# GET PROJECT SKILLS

@router.get("/{project_id}/skills", response_model=list[SkillResponse])
def get_project_skills(
    project_id: int,
    db: Session = Depends(get_db),
):
    skills = project_skill_service.get_project_skills(
        db, project_id
    )

    if skills is None:
        raise HTTPException(status_code=404, detail="Project not found.")

    return skills


# REMOVE ONE SKILL FROM PROJECT

@router.delete(
    "/{project_id}/skills/{skill_id}",
    dependencies=[Depends(require_admin_csrf)],
)
def remove_project_skill(
    project_id: int,
    skill_id: int,
    db: Session = Depends(get_db),
):
    result = project_skill_service.remove_project_skill(
        db, project_id, skill_id
    )

    if result is None:
        raise HTTPException(status_code=404, detail="Project not found.")

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Skill association not found."
        )

    return {"message": "Skill removed from project successfully."}
