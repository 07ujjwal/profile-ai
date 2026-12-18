from dataclasses import dataclass
from typing import Any


@dataclass(slots=True)
class RagDocument:
    page_content: str
    metadata: dict[str, Any]
