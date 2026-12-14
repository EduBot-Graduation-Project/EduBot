"""Data shapes of the AI service. They follow the contract in the Roadmap (1- Roadmap.pdf)."""
from enum import Enum
from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class GradeLevelEnum(str, Enum):
    GRADE1 = "Grade1"
    GRADE2 = "Grade2"
    GRADE3 = "Grade3"
    GRADE4 = "Grade4"
    GRADE5 = "Grade5"
    GRADE6 = "Grade6"
    GRADE7 = "Grade7"
    GRADE8 = "Grade8"
    GRADE9 = "Grade9"
    GRADE10 = "Grade10"
    GRADE11 = "Grade11"
    GRADE12 = "Grade12"


class ChunkTypeEnum(str, Enum):
    TEXT = "Text"
    EQUATION = "Equation"
    DIAGRAM = "Diagram"
    IMAGE = "Image"


class EmotionTypeEnum(str, Enum):
    NEUTRAL = "Neutral"
    CURIOSITY = "Curiosity"
    SURPRISE = "Surprise"
    ENCOURAGEMENT = "Encouragement"


# ---------------------------------------------------------------- the result
class LessonChunkDTO(BaseModel):
    orderIndex: int = Field(..., ge=1)
    speechText: str = Field(..., min_length=1)
    boardText: str = Field(..., min_length=1)
    chunkTypeEnum: ChunkTypeEnum = Field(default=ChunkTypeEnum.TEXT)
    emotionTypeEnum: EmotionTypeEnum = Field(default=EmotionTypeEnum.NEUTRAL)
    audioUrl: Optional[str] = Field(default=None)  # relative path, e.g. audios/<lessonId>/p1_c1.mp3
    imageUrl: Optional[str] = Field(default=None)  # relative path, e.g. images/<lessonId>/p1_img1.png


class LessonPageDTO(BaseModel):
    pageNumber: int = Field(..., ge=1)
    title: str = Field(..., min_length=1, max_length=150)
    chunks: List[LessonChunkDTO] = Field(default_factory=list)


class ProcessedLessonPayload(BaseModel):
    pages: List[LessonPageDTO] = Field(default_factory=list)


# ------------------------------------------------------- request / response
class ProcessLessonRequest(BaseModel):
    """.NET => FastAPI   POST /ai/process-lesson"""

    lessonId: str = Field(..., pattern=r"^[A-Za-z0-9_-]+$")
    fileUrl: str  # relative to the storage root, e.g. lessons/<guid>.pdf
    gradeLevelEnum: GradeLevelEnum
    callbackUrl: str


class ApiResponse(BaseModel):
    """Same envelope as ApiResponse<T> in the .NET backend."""

    isSuccess: bool
    message: str = ""
    data: Optional[ProcessedLessonPayload] = None
    errors: Optional[Dict[str, List[str]]] = None
