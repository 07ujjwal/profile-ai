
from pydantic import BaseModel, Field


class ProjectSkillAssign(BaseModel):
    skill_ids: list[int] = Field(
        ...,
        min_length=1,
        description="IDs of skills to associate with the project"
    )


class ProjectSkillResponse(BaseModel):
    project_id: int
    skill_ids: list[int]
