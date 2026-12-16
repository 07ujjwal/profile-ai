
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, HttpUrl



class ProjectBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    slug: str = Field(..., min_length=2, max_length=180)
    summary: str = Field(..., min_length=10, max_length=300)
    description: str = Field(..., min_length=10)

    repository_url: Optional[HttpUrl] = None
    live_url: Optional[HttpUrl] = None
    image_url: Optional[str] = Field(default=None, max_length=500)

    featured: bool = False
    display_order: int = 0
    status: str = "completed"


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=150)
    slug: Optional[str] = Field(default=None, min_length=2, max_length=180)
    summary: Optional[str] = Field(default=None, min_length=10, max_length=300)
    description: Optional[str] = Field(default=None, min_length=10)

    repository_url: Optional[HttpUrl] = None
    live_url: Optional[HttpUrl] = None
    image_url: Optional[str] = Field(default=None, max_length=500)

    featured: Optional[bool] = None
    display_order: Optional[int] = None
    status: Optional[str] = None


class ProjectResponse(ProjectBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
