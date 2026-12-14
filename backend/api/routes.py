
import os
import logging

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from dotenv import load_dotenv

from backend.models.schemas import SpeechRequest, SpeechResponse
from backend.providers.gemini_provider import GeminiTTSProvider
from backend.storage.audio_storage import AudioStorage
from backend.services.speech_service import SpeechService
from backend.services.chunk_service import ChunkService
from backend.services.lesson_reader import LessonReader

from features.tts import configure_tts


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

router = APIRouter()

storage = AudioStorage()
lesson_reader = LessonReader()

# Separate API keys for each authorized user.
api_keys = {
    "main": os.getenv("GEMINI_API_KEY_1"),
    "team": os.getenv("GEMINI_API_KEY_2"),
}

speech_services = {}
chunk_services = {}

for owner, api_key in api_keys.items():
    if api_key:
        provider = GeminiTTSProvider(api_key)
        speech_service = SpeechService(provider, storage)

        speech_services[owner] = speech_service

        chunk_services[owner] = ChunkService(
            lesson_reader=lesson_reader,
            speech_service=speech_service
        )


# Register all available TTS services for the lesson pipeline.
configure_tts(speech_services)


def get_services(owner: str):
    if owner not in api_keys:
        raise HTTPException(
            status_code=400,
            detail="Invalid key_owner. Use main or team."
        )

    if owner not in speech_services:
        raise HTTPException(
            status_code=400,
            detail=f"The API key for {owner} is missing from .env"
        )

    return speech_services[owner], chunk_services[owner]


@router.get("/")
def home():
    return {"message": "Educational Robot API is running"}


@router.post("/generate", response_model=SpeechResponse)
def generate_speech(
    request: SpeechRequest,
    key_owner: str = "main"
):
    speech_service, _ = get_services(key_owner)

    try:
        file_name = speech_service.generate_speech(
            text=request.text,
            voice_name=request.voice_name
        )

        return SpeechResponse(
            message="Audio generated successfully",
            voice=request.voice_name,
            audio_format="audio/mpeg",
            file=f"/audio/{file_name}"
        )

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception:
        logger.exception("Speech generation failed")
        raise HTTPException(
            status_code=500,
            detail="Audio generation failed"
        )


@router.get("/audio/{file_name}")
def get_audio(file_name: str):
    try:
        file_path = storage.get_path(file_name)

        return FileResponse(
            path=file_path,
            media_type="audio/mpeg",
            filename=file_name
        )

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except FileNotFoundError:
        raise HTTPException(
            status_code=404,
            detail="Audio file not found"
        )


@router.post("/chunks/{chunk_id}/generate")
def generate_chunk_audio(
    chunk_id: int,
    voice_name: str = "Puck",
    key_owner: str = "main"
):
    _, chunk_service = get_services(key_owner)

    try:
        return chunk_service.generate_chunk_audio(
            chunk_id=chunk_id,
            voice_name=voice_name
        )

    except ValueError as error:
        message = str(error)
        status_code = (
            404 if message == "Lecture chunk not found" else 400
        )
        raise HTTPException(
            status_code=status_code,
            detail=message
        )

    except Exception:
        logger.exception(
            "Audio generation failed for chunk %s",
            chunk_id
        )
        raise HTTPException(
            status_code=500,
            detail="Chunk audio generation failed"
        )


@router.post("/lesson/generate")
def generate_lesson_audio(
    voice_name: str = "Puck",
    key_owner: str = "main"
):
    _, chunk_service = get_services(key_owner)

    try:
        return chunk_service.generate_lesson_audio(
            voice_name=voice_name,
            chunks_per_group=4
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        logger.exception("Lesson audio generation failed")
        raise HTTPException(
            status_code=500,
            detail="Lesson audio generation failed"
        )
