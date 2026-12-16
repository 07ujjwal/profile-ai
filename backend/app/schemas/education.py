from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class EducationBase(BaseModel):
    institution: str = Field(..., min_length=2, max_length=200)
    degree: str = Field(..., min_length=2, max_length=150)
    field_of_study: Optional[str] = Field(default=None, max_length=150)

    start_date: Optional[date] = None
    end_date: Optional[date] = None

    grade: Optional[str] = Field(default=None, max_length=50)
    description: Optional[str] = None


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    institution: Optional[str] = Field(default=None, max_length=200)
    degree: Optional[str] = Field(default=None, max_length=150)
    field_of_study: Optional[str] = Field(default=None, max_length=150)

    start_date: Optional[date] = None
    end_date: Optional[date] = None

    grade: Optional[str] = Field(default=None, max_length=50)
    description: Optional[str] = None


class EducationResponse(EducationBase):
    id: int

    model_config = ConfigDict(from_attributes=True)