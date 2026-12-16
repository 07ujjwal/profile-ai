from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ExperienceBase(BaseModel):
    company: str = Field(..., min_length=2, max_length=150)
    role: str = Field(..., min_length=2, max_length=150)
    location: Optional[str] = None
    employment_type: Optional[str] = None

    start_date: date
    end_date: Optional[date] = None
    is_current: bool = False

    description: str = Field(..., min_length=5)
    display_order: int = 0


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None

    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_current: Optional[bool] = None

    description: Optional[str] = None
    display_order: Optional[int] = None


class ExperienceResponse(ExperienceBase):
    id: int

    model_config = ConfigDict(from_attributes=True)