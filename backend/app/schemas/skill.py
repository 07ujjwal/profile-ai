
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class SkillBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    category: str = Field(..., min_length=2, max_length=100)
    proficiency: Optional[str] = Field(default=None, max_length=30)
    display_order: int = Field(default=0, ge=0)


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    category: Optional[str] = Field(default=None, min_length=2, max_length=100)
    proficiency: Optional[str] = Field(default=None, max_length=30)
    display_order: Optional[int] = Field(default=None, ge=0)


class SkillResponse(SkillBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
