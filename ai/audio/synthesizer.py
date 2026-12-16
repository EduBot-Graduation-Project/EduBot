"""The voice step of the lesson pipeline: speechText of every chunk -> an mp3 file -> chunk.audioUrl.

Called by api/service.py after the LLM step:

    synthesize_lesson(lesson_id, pages, storage)

This one file has everything of the voice step:

    GeminiTTSProvider    Gemini TTS call (Interactions API, models + keys fallback) -> WAV
    wav_to_mp3           WAV -> MP3 with FFmpeg
    synthesize_lesson    one mp3 per chunk, saved in storage, path put in chunk.audioUrl

Settings in ai/.env (all optional except the key):

    GEMINI_API_KEY_1=...                    the TTS key (GEMINI_API_KEY is used if _1 and _2 are missing)
    GEMINI_API_KEY_2=...                    a second key, used when the first one has no quota left
    TTS_VOICE=Puck                          the Gemini voice name
    TTS_MIN_SECONDS_BETWEEN_REQUESTS=21     pause between two TTS requests (the free tier allows ~3/min);
                                            0 = no pause

FFmpeg must be installed and available on PATH (WAV -> MP3).
"""
import base64
import io
import logging
import os
import re
import shutil
import subprocess
import time
import wave
from pathlib import Path
from typing import Callable, List, Optional, Sequence

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

logger = logging.getLogger(__name__)

# ======================================================================= Gemini TTS (text -> WAV)

MODELS = (
    "gemini-3.8-flash-lite-tts",
    "gemini-3.8-flash-tts",
)

RETRYABLE_STATUS_CODES = {429, 500, 502, 503, 504}

STYLE = (
    "Natural Egyptian Arabic male narration. "
    "Warm, calm, confident and friendly, like a university teacher explaining a lecture. "
    "Use clear Egyptian Arabic pronunciation, crisp articulation, moderate speaking speed, "
    "and natural pauses between ideas. "
    "Pronounce English and scientific terms clearly and accurately. "
    "Avoid rushing or mumbling. Keep the delivery consistent and easy to understand."
)


def get_status_code(error: BaseException) -> Optional[int]:
    """Finds the HTTP status code of a Gemini error (429, 503, ...), or None."""
    for attribute in ("code", "status_code"):
        value = getattr(error, attribute, None)
        if value is not None:
            try:
                return int(value)
            except (TypeError, ValueError):
                pass

    response = getattr(error, "response", None)
    if response is not None:
        for attribute in ("status_code", "status"):
            value = getattr(response, attribute, None)
            if value is not None:
                try:
                    return int(value)
                except (TypeError, ValueError):
                    pass

    message = str(error).upper()
    if any(term in message for term in (
        "RESOURCE_EXHAUSTED", "TOO_MANY_REQUESTS", "RATE_LIMIT_EXCEEDED", "QUOTA_EXCEEDED",
    )):
        return 429

    match = re.search(r"\b(429|500|502|503|504)\b", message)
    return int(match.group(1)) if match else None


def to_wav(audio_data: bytes) -> bytes:
    """Raw 16-bit mono PCM (24 kHz) -> WAV. Data that is already WAV is returned as it is."""
    if audio_data.startswith(b"RIFF"):
        return audio_data

    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(24000)
        wav_file.writeframes(audio_data)
    return buffer.getvalue()


def _make_client(api_key: str):
    from google import genai  # imported here so that importing audio never needs the package
    from google.genai import types

    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            api_version="v1beta",
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


class GeminiTTSProvider:
    def __init__(
        self,
        api_keys: Sequence[str],
        models: Sequence[str] = MODELS,
        client_factory: Callable[[str], object] = _make_client,
    ) -> None:
        keys = [key.strip() for key in api_keys if key and key.strip()]
        if not keys:
            raise ValueError("At least one Gemini API key is needed for TTS")
        self.models = tuple(models)
        self._clients = [client_factory(key) for key in keys]

    def generate_audio(self, text: str, voice_name: str = "Puck") -> bytes:
        """Text -> WAV bytes. Tries every model of every key, in order, while the error is a
        quota/overload error. Any other error is raised at once."""
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        last_error: Optional[BaseException] = None
        for key_number, client in enumerate(self._clients, start=1):
            for model_name in self.models:
                try:
                    return self._generate(client, model_name, text, voice_name)
                except Exception as error:
                    last_error = error
                    status_code = get_status_code(error)
                    logger.warning(
                        "TTS failed (key %d, model %s, status %s): %s",
                        key_number, model_name, status_code, ascii(str(error))[:300],
                    )
                    if status_code not in RETRYABLE_STATUS_CODES:
                        raise

        raise last_error or RuntimeError("All TTS models failed")

    @staticmethod
    def _generate(client, model_name: str, text: str, voice_name: str) -> bytes:
        interaction = client.interactions.create(
            model=model_name,
            input=[
                {
                    "type": "user_input",
                    "content": [
                        {
                            "type": "text",
                            "text": text,
                            "annotations": [{"type": "speech_metadata", "style": STYLE}],
                        }
                    ],
                }
            ],
            response_format={"type": "audio"},
            generation_config={"speech_config": [{"voice": voice_name}]},
        )

        output_audio = interaction.output_audio
        if output_audio is None or not output_audio.data:
            raise RuntimeError("Gemini did not return audio data")

        return to_wav(base64.b64decode(output_audio.data))


# ======================================================================= lesson (chunks -> mp3 files)

DEFAULT_VOICE = "Puck"
DEFAULT_MIN_SECONDS_BETWEEN_REQUESTS = 21.0
AUDIO_FOLDER = "audios"


def wav_to_mp3(wav_data: bytes) -> bytes:
    if shutil.which("ffmpeg") is None:
        raise RuntimeError("FFmpeg was not found on PATH. Install FFmpeg to create the lesson audio.")

    result = subprocess.run(
        ["ffmpeg", "-y", "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "192k", "-f", "mp3", "pipe:1"],
        input=wav_data,
        capture_output=True,
        timeout=120,
    )
    if result.returncode != 0 or not result.stdout:
        details = result.stderr.decode("utf-8", errors="replace").strip()[-300:]
        raise RuntimeError(f"FFmpeg could not convert the audio to mp3: {details}")
    return result.stdout


def _api_keys() -> List[str]:
    keys = [os.getenv("GEMINI_API_KEY_1"), os.getenv("GEMINI_API_KEY_2")]
    keys = [key.strip() for key in keys if key and key.strip()]
    if not keys and os.getenv("GEMINI_API_KEY"):
        keys = [os.environ["GEMINI_API_KEY"].strip()]
    return keys


def _default_provider():
    keys = _api_keys()
    if not keys:
        raise RuntimeError("No Gemini API key for TTS: set GEMINI_API_KEY_1 in ai/.env")
    return GeminiTTSProvider(keys)


def _min_seconds_between_requests() -> float:
    raw = os.getenv("TTS_MIN_SECONDS_BETWEEN_REQUESTS")
    if raw is None or not raw.strip():
        return DEFAULT_MIN_SECONDS_BETWEEN_REQUESTS
    try:
        return max(0.0, float(raw))
    except ValueError:
        logger.warning("TTS_MIN_SECONDS_BETWEEN_REQUESTS=%r is not a number, using the default", raw)
        return DEFAULT_MIN_SECONDS_BETWEEN_REQUESTS


def synthesize_lesson(
    lesson_id: str,
    pages,
    storage,
    *,
    provider=None,
    voice: Optional[str] = None,
    min_seconds_between_requests: Optional[float] = None,
) -> None:
    """Creates one mp3 per chunk and puts its relative path in chunk.audioUrl.

    pages is the list of LessonPageDTO of the lesson. The files are saved with
    storage.save_file("audios", "p<page>_c<chunk>.mp3", data, lesson_id=lesson_id), so the path is
    audios/<lessonId>/p1_c1.mp3. If anything fails, the files of this run are deleted, every
    audioUrl of this run is set back to None and the error is raised (the service then reports
    errors.tts). A chunk that already has an audioUrl is skipped.
    """
    chunks = [(page, chunk) for page in pages for chunk in page.chunks if not chunk.audioUrl]
    if not chunks:
        return

    provider = provider or _default_provider()
    voice = voice or os.getenv("TTS_VOICE") or DEFAULT_VOICE
    wait = _min_seconds_between_requests() if min_seconds_between_requests is None else min_seconds_between_requests

    saved_paths: List[str] = []
    changed_chunks = []
    last_request_at: Optional[float] = None
    try:
        for number, (page, chunk) in enumerate(chunks, start=1):
            if wait > 0 and last_request_at is not None:
                remaining = wait - (time.monotonic() - last_request_at)
                if remaining > 0:
                    time.sleep(remaining)

            logger.info("TTS lesson %s: chunk %d/%d (page %d, chunk %d)",
                        lesson_id, number, len(chunks), page.pageNumber, chunk.orderIndex)
            wav_data = provider.generate_audio(chunk.speechText.strip(), voice)
            last_request_at = time.monotonic()

            path = storage.save_file(
                AUDIO_FOLDER,
                f"p{page.pageNumber}_c{chunk.orderIndex}.mp3",
                wav_to_mp3(wav_data),
                lesson_id=lesson_id,
            )
            saved_paths.append(path)
            chunk.audioUrl = path
            changed_chunks.append(chunk)
    except Exception:
        for chunk in changed_chunks:
            chunk.audioUrl = None
        for path in saved_paths:
            try:
                storage.delete_file(path)
            except Exception:
                logger.warning("Could not delete %s after the TTS failure", path)
        raise
