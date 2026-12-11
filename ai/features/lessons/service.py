"""The whole job for one lesson: read the file, chunk it, write the speech, call the backend back.

Flow (see "From .NET To Python" in the Roadmap):
  .NET  --POST /ai/process-lesson-->  FastAPI   (answers 202 at once)
  FastAPI works in the background, then
  FastAPI --POST callbackUrl-->  .NET   (ApiResponse with the pages, or the errors)
"""
import logging
import time
from pathlib import Path
from typing import Dict, List

import httpx

from features.llm.egyptian import EgyptianRewriter

from .chunker import ContentChunker
from .cleaner import TextCleaner
from shared.file_storage import storage

from .config import settings
from .extractor import PdfLessonExtractor
from .schemas import ApiResponse, ProcessLessonRequest

try:  # written by the teammate who owns the voice: features/tts/__init__.py
    from features.tts import synthesize_lesson  # type: ignore[attr-defined]
except ImportError:
    synthesize_lesson = None

logger = logging.getLogger(__name__)


def process_lesson(request: ProcessLessonRequest) -> None:
    """Runs in the background. Never raises: every problem becomes a failure callback."""
    try:
        response = build_response(request)
    except Exception as exc:  # last safety net
        logger.exception("Unexpected error while processing lesson %s", request.lessonId)
        response = _failure("Failed to process lesson.", "server", f"Unexpected error: {exc}")
    send_callback(request.callbackUrl, response)


def build_response(request: ProcessLessonRequest) -> ApiResponse:
    # 1) find the file in the shared storage
    try:
        pdf_path: Path = storage.resolve_lesson_file(request.fileUrl)
    except (FileNotFoundError, ValueError) as exc:
        return _failure("Failed to process lesson PDF.", "file", str(exc))

    # 2) PDF -> pages -> chunks
    try:
        extractor = PdfLessonExtractor(TextCleaner(), ContentChunker(settings.max_chunk_chars), storage)
        payload = extractor.process(pdf_path=pdf_path, lesson_id=request.lessonId)
    except Exception as exc:
        logger.exception("PDF extraction failed for lesson %s", request.lessonId)
        return _failure(
            "Failed to process lesson PDF.", "pdf", f"Could not read the provided file ({type(exc).__name__})."
        )

    if sum(len(page.chunks) for page in payload.pages) == 0:
        return _failure(
            "Failed to process lesson PDF.", "pdf", "Could not extract readable text from the provided file."
        )

    # 3) speech in Egyptian Arabic + emotion (needs the LLM)
    try:
        rewriter = EgyptianRewriter()
        for page in payload.pages:
            changed = rewriter.rewrite_page(page, request.gradeLevelEnum)
            if page.chunks and changed == 0:
                raise RuntimeError(f"the LLM gave no answer for page {page.pageNumber}")
    except Exception as exc:
        logger.exception("LLM step failed for lesson %s", request.lessonId)
        return _failure("Failed to generate the lesson speech.", "llm", str(exc))


    # Print the result after successful rewriting
    for page in payload.pages:
        print(f"\nPage: {page.pageNumber}")

        for chunk in page.chunks:
            print("Chunk:", chunk.orderIndex)
            print("Speech:", chunk.speechText)
            print("Board:", chunk.boardText)
            print("Audio:", chunk.audioUrl)

    # 4) voice files (another teammate's job). Fills chunk.audioUrl.
    if synthesize_lesson is not None:
        try:
            synthesize_lesson(request.lessonId, payload.pages, storage)
        except Exception as exc:
            logger.exception("TTS step failed for lesson %s", request.lessonId)
            return _failure("Failed to generate the lesson audio.", "tts", str(exc))
    else:
        logger.warning("features.tts.synthesize_lesson not found: audioUrl stays null")

    return ApiResponse(isSuccess=True, message="Lesson processed successfully.", data=payload)


def send_callback(callback_url: str, response: ApiResponse, attempts: int = 3) -> bool:
    body = response.model_dump(mode="json")
    for attempt in range(1, attempts + 1):
        try:
            reply = httpx.post(callback_url, json=body, timeout=settings.api_timeout_seconds)
            reply.raise_for_status()
            logger.info("Callback sent to %s (isSuccess=%s)", callback_url, response.isSuccess)
            return True
        except httpx.HTTPError as exc:
            logger.warning("Callback attempt %d/%d failed: %s", attempt, attempts, exc)
            time.sleep(2 * attempt)
    logger.error("Could not reach the callback %s. The result is lost!", callback_url)
    return False


def _failure(message: str, field: str, error: str) -> ApiResponse:
    errors: Dict[str, List[str]] = {field: [error]}
    return ApiResponse(isSuccess=False, message=message, data=None, errors=errors)
