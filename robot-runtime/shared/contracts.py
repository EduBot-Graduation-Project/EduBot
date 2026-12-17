from dataclasses import dataclass
from enum import  StrEnum


# Enums
class ChunkTypeEnum(StrEnum):
    Text = 'Text'
    Equation = 'Equation'
    Diagram = 'Diagram'
    Image = 'Image'

class EmotionTypeEnum(StrEnum):
    Neutral = 'Neutral'
    Curiosity = 'Curiosity'
    Surprise = 'Surprise'
    Encouragement = 'Encouragement'

# Chunks Delevered From .NET We Use frozen because it's type class not editable
@dataclass(frozen=True)
class ClassroomChunkDto:
    boardText:str
    audioUrl:str
    imageUrl:str
    chunkTypeEnum:ChunkTypeEnum
    emotionTypeEnum:EmotionTypeEnum
    sessionId: str
    pageNumber: int
    pageTitle: str | None

# Events And Invokes Names In Real-Time
DELIVER_CHUNK = "DeliverChunk"
SESSION_ENDED = "SessionEnded"
JOIN_CLASSROOM = "JoinClassroom"
AUDIO_FINISHED = "AudioFinished"