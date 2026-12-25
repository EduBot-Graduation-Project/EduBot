from pathlib import Path
from typing import List, Optional

from api.schemas import LessonPageDTO
from shared.file_storage import FileStorage

from .extractor import ExtractedImage, PdfImageExtractor
from .generator import AiImageGenerator


def attach_lesson_images(
    lesson_id: str,
    pdf_path: Path,
    pages: List[LessonPageDTO],
    storage: FileStorage,
    extractor: Optional[PdfImageExtractor] = None,
    generator: Optional[AiImageGenerator] = None,
    max_images_per_page: int = 1,
) -> None:
    image_extractor = extractor or PdfImageExtractor()
    image_generator = generator or AiImageGenerator()

    images_by_page = image_extractor.extract_by_page(pdf_path)

    for page in pages:
        if not page.chunks:
            continue

        page_images = images_by_page.get(page.pageNumber)
        if page_images:
            _attach_extracted_images(
                lesson_id,
                page.chunks,
                page_images[:max_images_per_page],
                storage,
            )
        else:
            _attach_generated_image(
                lesson_id,
                page,
                image_generator,
                storage,
            )


def _attach_extracted_images(
    lesson_id: str,
    chunks: list,
    images: List[ExtractedImage],
    storage: FileStorage,
) -> None:
    total_chunks = len(chunks)
    total_images = len(images)

    for i, img in enumerate(images):
        target_idx = min(int(i * total_chunks / total_images), total_chunks - 1)
        filename = f"p{img.page_number}_img{img.index}.{img.ext}"
        chunks[target_idx].imageUrl = storage.save_file(
            folder=storage.IMAGES,
            filename=filename,
            data=img.data,
            lesson_id=lesson_id,
        )


def _attach_generated_image(
    lesson_id: str,
    page: LessonPageDTO,
    generator: AiImageGenerator,
    storage: FileStorage,
) -> None:
    first_chunk = page.chunks[0]
    title = getattr(page, "title", "") or getattr(page, "pageTitle", "") or ""
    chunk_text = getattr(first_chunk, "boardText", "") or getattr(first_chunk, "speechText", "")

    topic = f"{title}. {chunk_text[:200]}".strip()
    if not topic or topic == ".":
        return

    image_bytes = generator.generate(topic)
    if not image_bytes:
        return

    filename = f"p{page.pageNumber}_ai.png"
    first_chunk.imageUrl = storage.save_file(
        folder=storage.IMAGES,
        filename=filename,
        data=image_bytes,
        lesson_id=lesson_id,
    )