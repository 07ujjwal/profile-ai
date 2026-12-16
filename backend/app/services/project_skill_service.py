
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.skill import Skill


def assign_skills_to_project(
    db: Session,
    project_id: int,
    skill_ids: list[int],
) -> Project | None:
    """Replace a project's skill associations."""

    project = db.get(Project, project_id)

    if not project:
        return None

    # Remove duplicate IDs while preserving order
    unique_ids = list(dict.fromkeys(skill_ids))

    skills = list(
        db.scalars(
            select(Skill).where(Skill.id.in_(unique_ids))
        ).all()
    )

    # Reject the entire request if any skill ID is invalid
    if len(skills) != len(unique_ids):
        raise ValueError("One or more skill IDs do not exist.")

    try:
        project.skills = skills
        db.commit()
        db.refresh(project)
        return project
    except Exception:
        db.rollback()
        raise


def get_project_skills(
    db: Session,
    project_id: int,
) -> list[Skill] | None:
    """Retrieve all skills associated with a project."""

    project = db.get(Project, project_id)

    if not project:
        return None

    return list(project.skills)


def remove_project_skill(
    db: Session,
    project_id: int,
    skill_id: int,
) -> bool | None:
    """Remove one skill association without deleting the skill."""

    project = db.get(Project, project_id)

    if not project:
        return None

    skill = db.get(Skill, skill_id)

    if not skill or skill not in project.skills:
        return False

    try:
        project.skills.remove(skill)
        db.commit()
        return True
    except Exception:
        db.rollback()
        raise
