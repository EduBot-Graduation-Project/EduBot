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
) -> None:
    image_extractor = extractor or PdfImageExtractor()
    image_generator = generator or AiImageGenerator()

    images_by_page = image_extractor.extract_by_page(pdf_path)

    for page in pages:
        if not page.chunks:
            continue

        page_images = images_by_page.get(page.pageNumber)
        if page_images:
            _attach_extracted_image(lesson_id, page.chunks[0], page_images[0], storage)
        else:
            _attach_generated_image(lesson_id, page.pageNumber, page.chunks[0], image_generator, storage)


def _attach_extracted_image(
    lesson_id: str,
    first_chunk: object,
    img: ExtractedImage,
    storage: FileStorage,
) -> None:
    filename = f"p{img.page_number}_img{img.index}.{img.ext}"
    first_chunk.imageUrl = storage.save_file(
        folder=storage.IMAGES,
        filename=filename,
        data=img.data,
        lesson_id=lesson_id,
    )


def _attach_generated_image(
    lesson_id: str,
    page_number: int,
    first_chunk: object,
    generator: AiImageGenerator,
    storage: FileStorage,
) -> None:
    topic = getattr(first_chunk, "boardText", "") or getattr(first_chunk, "speechText", "")
    image_bytes = generator.generate(topic)
    if not image_bytes:
        return

    filename = f"p{page_number}_ai.png"
    first_chunk.imageUrl = storage.save_file(
        folder=storage.IMAGES,
        filename=filename,
        data=image_bytes,
        lesson_id=lesson_id,
    )