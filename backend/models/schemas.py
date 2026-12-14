
from pydantic import BaseModel, Field


class SpeechRequest(BaseModel):
    text: str = Field(..., min_length=1)
    voice_name: str = "Puck"


class ChunkRequest(BaseModel):
    chunk_id: int = Field(..., gt=0)
    lecture_id: int = Field(..., gt=0)
    text: str = Field(..., min_length=1)
    language: str = "ar"


class SpeechResponse(BaseModel):
    message: str
    voice: str
    audio_format: str
    file: str
