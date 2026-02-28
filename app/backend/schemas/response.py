from pydantic import BaseModel
from typing import List, Optional


# -------------------------
# Ask Response
# -------------------------
class AskResponse(BaseModel):
    answer: str
    sources: List[str]


# -------------------------
# Generic Message Response
# -------------------------
class MessageResponse(BaseModel):
    message: str


# -------------------------
# Advanced (Future-Ready)
# -------------------------
class AskDetailedResponse(BaseModel):
    answer: str
    sources: List[str]
    confidence: Optional[float] = None
    tokens_used: Optional[int] = None