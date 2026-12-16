
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class DocumentResponse(BaseModel):
    id: int
    title: str
    filename: str
    stored_filename: str
    file_path: str
    file_url: Optional[str] = None
    file_type: str
    file_size: int
    checksum: str
    status: str
    page_count: Optional[int] = None
    uploaded_at: datetime
    processed_at: Optional[datetime] = None
    error_message: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
