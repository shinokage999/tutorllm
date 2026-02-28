from pydantic import BaseModel, HttpUrl
from typing import Optional


# -------------------------
# Ask Question Request
# -------------------------
class AskRequest(BaseModel):
    query: str


# -------------------------
# YouTube Ingestion Request
# -------------------------
class YouTubeIngestRequest(BaseModel):
    url: HttpUrl


# -------------------------
# Optional Future Extension
# -------------------------
class AskWithFilterRequest(BaseModel):
    query: str
    source_type: Optional[str] = None  # "pdf" or "youtube"