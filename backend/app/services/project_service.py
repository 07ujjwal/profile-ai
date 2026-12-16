
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectUpdate


def create_project(db: Session, project_data: ProjectCreate) -> Project:
    """Create a new project."""

    data = project_data.model_dump()

    # Convert validated URL objects into strings for database storage
    for field in ("repository_url", "live_url"):
        if data.get(field) is not None:
            data[field] = str(data[field])

    project = Project(**data)

    try:
        db.add(project)
        db.commit()
        db.refresh(project)
        return project
    except IntegrityError:
        db.rollback()
        raise


def get_projects(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    featured: bool | None = None,
) -> list[Project]:
    """Return projects with optional featured filtering."""

    query = select(Project)

    if featured is not None:
        query = query.where(Project.featured == featured)

    query = (
        query
        .order_by(Project.display_order.asc(), Project.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(query).all())


def get_project_by_id(db: Session, project_id: int) -> Project | None:
    """Find a project by its primary key."""

    return db.get(Project, project_id)


def get_project_by_slug(db: Session, slug: str) -> Project | None:
    """Find a project by its unique slug."""

    query = select(Project).where(Project.slug == slug)
    return db.scalar(query)


def update_project(
    db: Session,
    project: Project,
    project_data: ProjectUpdate,
) -> Project:
    """Update only the fields supplied by the client."""

    update_data = project_data.model_dump(exclude_unset=True)

    for field in ("repository_url", "live_url"):
        if field in update_data and update_data[field] is not None:
            update_data[field] = str(update_data[field])

    try:
        for field, value in update_data.items():
            setattr(project, field, value)

        db.commit()
        db.refresh(project)
        return project
    except IntegrityError:
        db.rollback()
        raise


def delete_project(db: Session, project: Project) -> None:
    """Delete a project."""

    db.delete(project)
    db.commit()
