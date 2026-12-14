import subprocess
import logging

logger = logging.getLogger(__name__)

_speech_services = {}


def configure_tts(speech_services):
    """Register all available speech services."""
    global _speech_services
    _speech_services = dict(speech_services)


def convert_wav_to_mp3(wav_bytes: bytes) -> bytes:
    if not wav_bytes:
        raise ValueError("Audio data is empty")

    result = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel", "error",
            "-i", "pipe:0",
            "-f", "mp3",
            "-b:a", "128k",
            "pipe:1",
        ],
        input=wav_bytes,
        capture_output=True,
        check=True,
    )

    return result.stdout


def _get_value(item, name):
    if isinstance(item, dict):
        return item.get(name)
    return getattr(item, name, None)


def _set_value(item, name, value):
    if isinstance(item, dict):
        item[name] = value
    else:
        setattr(item, name, value)


def synthesize_lesson(
    lesson_id: str,
    pages,
    storage,
    key_owner: str = "main"
) -> None:

    speech_service = _speech_services.get(key_owner)

    if speech_service is None:
        raise RuntimeError(
            f"No TTS service configured for {key_owner}"
        )

    total_chunks = 0
    successful_chunks = 0

    for page in pages:
        page_number = _get_value(page, "pageNumber")

        for chunk in (_get_value(page, "chunks") or []):
            total_chunks += 1

            try:
                order_index = _get_value(chunk, "orderIndex")
                text = (_get_value(chunk, "speechText") or "").strip()

                if not text:
                    raise ValueError("Chunk speechText is empty")

                wav_bytes = speech_service.provider.generate_audio(
                    text=text,
                    voice_name="Puck",
                )

                mp3_bytes = convert_wav_to_mp3(wav_bytes)

                relative_path = storage.save_file(
                    "audios",
                    f"p{page_number}_c{order_index}.mp3",
                    mp3_bytes,
                    lesson_id=lesson_id,
                )

                _set_value(chunk, "audioUrl", relative_path)
                successful_chunks += 1

            except Exception:
                logger.exception(
                    "Failed to generate audio for page %s, chunk %s",
                    page_number,
                    order_index,
                )
                _set_value(chunk, "audioUrl", None)

    if total_chunks == 0 or successful_chunks == 0:
        raise RuntimeError(
            "Failed to generate audio for all lesson chunks"
        )