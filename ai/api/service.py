"""The whole job for one lesson: read the text of the PDF, let the LLM build the lesson JSON,
call the backend back.

Flow (see "From .NET To Python" in the Roadmap):
  .NET  --POST /ai/process-lesson-->  FastAPI   (answers 202 at once)
  FastAPI works in the background:
      PDF  ->  text only  ->  LLM (ONE request for the whole lesson)  ->  pages + chunks JSON
  then FastAPI --POST callbackUrl-->  .NET   (ApiResponse with the pages, or the errors)
"""
import logging
import time
from pathlib import Path
from typing import Dict, List, Optional

import httpx

from ai_send.lesson_builder import LessonBuilder
from shared.file_storage import storage
from text_extract.extractor import PageText, PdfTextExtractor

from .schemas import (
    ApiResponse,
    GradeLevelEnum,
    LessonPageDTO,
    ProcessedLessonPayload,
    ProcessLessonRequest,
)

try:  # written by the teammate who owns the voice: audio/__init__.py
    from audio import synthesize_lesson  # type: ignore[attr-defined]
except ImportError:
    synthesize_lesson = None

try:  # image_extraction/__init__.py
    from image_extraction import attach_lesson_images  # type: ignore[attr-defined]
except ImportError:
    attach_lesson_images = None

logger = logging.getLogger(__name__)

CALLBACK_TIMEOUT_SECONDS = 30  # how long we wait for the backend to answer the callback


def process_lesson(request: ProcessLessonRequest) -> None:
    """Runs in the background. Never raises: every problem becomes a failure callback."""
    try:
        response = build_response(request)
    except Exception as exc:  # last safety net
        logger.exception("Unexpected error while processing lesson %s", request.lessonId)
        response = _failure(
            "Failed to process lesson.", "server", f"Unexpected error ({type(exc).__name__})."
        )
    send_callback(request.callbackUrl, response)


def build_response(request: ProcessLessonRequest) -> ApiResponse:
    # 1) find the file in the shared storage
    try:
        pdf_path: Path = storage.resolve_lesson_file(request.fileUrl)
    except (FileNotFoundError, ValueError) as exc:
        return _failure("Failed to process lesson PDF.", "file", str(exc))

    # 2) PDF -> text of every page (text only)
    try:
        page_texts = PdfTextExtractor().extract(pdf_path)
    except Exception as exc:
        logger.exception("PDF extraction failed for lesson %s", request.lessonId)
        return _failure(
            "Failed to process lesson PDF.", "pdf", f"Could not read the provided file ({type(exc).__name__})."
        )

    if not any(p.text for p in page_texts):
        return _failure(
            "Failed to process lesson PDF.", "pdf", "Could not extract readable text from the provided file."
        )

    # 3) text -> pages and chunks (LLM)
    try:
        payload = generate_payload(page_texts, request.gradeLevelEnum)
    except Exception as exc:
        logger.exception("LLM step failed for lesson %s", request.lessonId)
        return _failure("Failed to generate the lesson content.", "llm", str(exc))

    # Print the result after the LLM step
    for page in payload.pages:
        print(f"\nPage: {page.pageNumber}")

        for chunk in page.chunks:
            print("Chunk:", chunk.orderIndex)
            print("Speech:", chunk.speechText)
            print("Board:", chunk.boardText)
            print("Audio:", chunk.audioUrl)

    # 4) voice files (audio/ folder). Fills chunk.audioUrl.
    if synthesize_lesson is not None:
        try:
            synthesize_lesson(request.lessonId, payload.pages, storage)
        except Exception as exc:
            logger.exception("TTS step failed for lesson %s", request.lessonId)
            return _failure("Failed to generate the lesson audio.", "tts", str(exc))
    else:
        logger.warning("audio.synthesize_lesson not found: audioUrl stays null")

    # 5) image files (image_extraction/ folder). Fills chunk.imageUrl.
    if attach_lesson_images is not None:
        try:
            attach_lesson_images(request.lessonId, pdf_path, payload.pages, storage)
        except Exception as exc:
            logger.exception(
                "Image extraction step failed for lesson %s, skipping images: %s",
                request.lessonId,
                exc,
            )
    else:
        logger.warning("image_extraction.attach_lesson_images not found: imageUrl stays null")

    return ApiResponse(isSuccess=True, message="Lesson processed successfully.", data=payload)


def generate_payload(
    page_texts: List[PageText],
    grade: Optional[GradeLevelEnum] = None,
    builder: Optional[LessonBuilder] = None,
) -> ProcessedLessonPayload:
    """Text of the PDF pages -> the lesson JSON. ONE LLM request for the whole lesson.

    A lessonPage is one board page (a slide). One PDF page can give several board pages.
    pageNumber and orderIndex count on through the whole lesson: board page 4 continues after
    board page 3, chunk 21 continues after chunk 20, even when a new PDF page starts.
    A PDF page without text (only a picture, for example) is skipped.
    Raises an exception if the LLM cannot build the lesson.
    """
    pages_with_text = []
    for page_text in page_texts:
        if page_text.text:
            pages_with_text.append((page_text.pageNumber, page_text.text))
        else:
            logger.info("PDF page %d has no text, skipped", page_text.pageNumber)
    if not pages_with_text:
        return ProcessedLessonPayload(pages=[])

    builder = builder or LessonBuilder()
    pages: List[LessonPageDTO] = builder.build_lesson(pages_with_text, grade)
    chunk_counter = 0
    for page_counter, board_page in enumerate(pages, start=1):
        board_page.pageNumber = page_counter
        for chunk in board_page.chunks:
            chunk_counter += 1
            chunk.orderIndex = chunk_counter
    return ProcessedLessonPayload(pages=pages)


def send_callback(callback_url: str, response: ApiResponse, attempts: int = 3) -> bool:
    body = response.model_dump(mode="json")
    for attempt in range(1, attempts + 1):
        try:
            reply = httpx.post(callback_url, json=body, timeout=CALLBACK_TIMEOUT_SECONDS)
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