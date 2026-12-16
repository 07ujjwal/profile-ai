from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class CertificationBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    issuer: str = Field(..., min_length=2, max_length=150)

    credential_id: Optional[str] = Field(default=None, max_length=150)
    credential_url: Optional[str] = Field(default=None, max_length=500)

    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    name: Optional[str] = Field(default=None, max_length=200)
    issuer: Optional[str] = Field(default=None, max_length=150)

    credential_id: Optional[str] = Field(default=None, max_length=150)
    credential_url: Optional[str] = Field(default=None, max_length=500)

    issue_date: Optional[date] = None
    expiry_date: Optional[date] = None


class CertificationResponse(CertificationBase):
    id: int

    model_config = ConfigDict(from_attributes=True)