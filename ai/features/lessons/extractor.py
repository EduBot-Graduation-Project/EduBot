import logging
from dataclasses import dataclass, field
from pathlib import Path
from typing import List, Optional

import pymupdf as fitz

from .chunker import ContentChunker
from .cleaner import TextCleaner
from .config import settings
from shared.file_storage import FileStorage
from .pdf_text import Char, build_text, read_chars
from .schemas import (
    ChunkTypeEnum,
    EmotionTypeEnum,
    LessonChunkDTO,
    LessonPageDTO,
    ProcessedLessonPayload,
)

logger = logging.getLogger(__name__)


@dataclass
class PageItem:
    """One thing on the page: a paragraph of text or a picture."""

    rect: fitz.Rect
    kind: str  # "text" or "image"
    chars: List[Char] = field(default_factory=list)
    image_path: Optional[str] = None  # relative path inside the storage
    caption: str = ""
    line_height: float = 0.0


class PdfLessonExtractor:
    def __init__(
        self,
        cleaner: TextCleaner,
        chunker: ContentChunker,
        storage: FileStorage,
    ) -> None:
        self.cleaner = cleaner
        self.chunker = chunker
        self.storage = storage

    # ------------------------------------------------------------------ public
    def process(self, pdf_path: Path, lesson_id: str) -> ProcessedLessonPayload:
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")

        logger.info("Starting PDF extraction for lesson_id=%s", lesson_id)
        pages: List[LessonPageDTO] = []

        with fitz.open(str(pdf_path)) as doc:
            for page_index in range(len(doc)):
                pages.append(
                    self._process_single_page(
                        doc, doc[page_index], pdf_path, page_index, lesson_id
                    )
                )

        # orderIndex keeps counting across pages (page 2 continues after page 1)
        counter = 0
        for page_dto in pages:
            for chunk in page_dto.chunks:
                counter += 1
                chunk.orderIndex = counter

        logger.info("Completed PDF extraction. Total pages=%d", len(pages))
        return ProcessedLessonPayload(pages=pages)

    # ------------------------------------------------------------- one page
    def _process_single_page(
        self,
        doc: fitz.Document,
        page: fitz.Page,
        pdf_path: Path,
        page_index: int,
        lesson_id: str,
    ) -> LessonPageDTO:
        page_number = page_index + 1
        figures = self._find_figures(doc, page, lesson_id, page_number)
        paragraphs = self._find_paragraphs(page, pdf_path, page_index, figures)
        items = self._reading_order(page, paragraphs + figures)

        chunks: List[LessonChunkDTO] = []
        page_title: Optional[str] = None
        is_arabic = False

        for item in items:
            if item.kind == "text":
                cleaned = self.cleaner.clean(build_text(item.chars))
                if not cleaned:
                    continue
                if page_title is None:
                    page_title = cleaned[:150]
                is_arabic = is_arabic or any("؀" <= ch <= "ۿ" for ch in cleaned)
                for sub_text in self.chunker.split_text(cleaned):
                    chunks.append(
                        LessonChunkDTO(
                            orderIndex=len(chunks) + 1,
                            speechText=sub_text,
                            boardText=sub_text,
                            chunkTypeEnum=self.chunker.detect_type(sub_text),
                            emotionTypeEnum=EmotionTypeEnum.NEUTRAL,
                        )
                    )
            else:
                number = sum(1 for c in chunks if c.chunkTypeEnum == ChunkTypeEnum.IMAGE) + 1
                caption = self.cleaner.clean(item.caption)
                speech = (
                    f"لننظر معاً إلى الشكل التوضيحي رقم {number} في صفحة {page_number}."
                    if is_arabic
                    else f"Let's look together at figure {number} on page {page_number}."
                )
                chunks.append(
                    LessonChunkDTO(
                        orderIndex=len(chunks) + 1,
                        speechText=speech,
                        boardText=caption or f"Figure {number} (Page {page_number})",
                        imageUrl=item.image_path,
                        chunkTypeEnum=ChunkTypeEnum.IMAGE,
                        emotionTypeEnum=EmotionTypeEnum.NEUTRAL,
                    )
                )

        return LessonPageDTO(
            pageNumber=page_number,
            title=page_title or f"Page {page_number}",
            chunks=chunks,
        )

    # ------------------------------------------------------------- figures
    def _find_figures(
        self, doc: fitz.Document, page: fitz.Page, lesson_id: str, page_number: int
    ) -> List[PageItem]:
        """Finds pictures: vector drawings (diagrams) and embedded images."""
        page_rect = page.rect
        found: List[fitz.Rect] = []
        embedded: List[tuple] = []  # (rect, xref)

        # 1) diagrams drawn with lines/shapes (not real image files)
        for rect in page.cluster_drawings():
            if rect.width >= settings.min_figure_size and rect.height >= settings.min_figure_size:
                found.append(rect)

        # 2) real embedded images
        seen = set()
        for img in page.get_images(full=True):
            xref = img[0]
            if xref in seen:
                continue
            seen.add(xref)
            info = doc.extract_image(xref)
            if info.get("width", 0) < settings.min_image_size or info.get("height", 0) < settings.min_image_size:
                continue
            for rect in page.get_image_rects(xref):
                if rect.width > page_rect.width * 0.9:  # page-wide banner/background
                    continue
                if any(f.contains(rect) for f in found):
                    continue
                embedded.append((rect, xref))

        items: List[PageItem] = []
        counter = 1
        for rect in found:
            rect = (rect + (-6, -6, 6, 6)) & page_rect
            data = page.get_pixmap(clip=rect, dpi=settings.figure_dpi).tobytes("png")
            saved = self.storage.save_file(
                FileStorage.IMAGES, f"p{page_number}_img{counter}.png", data, lesson_id=lesson_id
            )
            items.append(PageItem(rect=rect, kind="image", image_path=saved))
            counter += 1
        for rect, xref in embedded:
            info = doc.extract_image(xref)
            saved = self.storage.save_file(
                FileStorage.IMAGES,
                f"p{page_number}_img{counter}.{info['ext']}",
                info["image"],
                lesson_id=lesson_id,
            )
            items.append(PageItem(rect=rect, kind="image", image_path=saved))
            counter += 1
        return items

    # ----------------------------------------------------------- paragraphs
    def _find_paragraphs(
        self,
        page: fitz.Page,
        pdf_path: Path,
        page_index: int,
        figures: List[PageItem],
    ) -> List[PageItem]:
        chars = read_chars(pdf_path, page_index)
        blocks = self._line_segments(page)
        bullets = self._find_bullets(page)

        # give every letter to the line it sits inside
        per_block: List[List[Char]] = [[] for _ in blocks]
        for ch in chars:
            if not ch.text.strip():
                continue
            best, best_dist = None, None
            for i, r in enumerate(blocks):
                dx = max(r.x0 - ch.cx, 0, ch.cx - r.x1)
                dy = max(r.y0 - ch.cy, 0, ch.cy - r.y1)
                dist = dx + dy
                if best_dist is None or dist < best_dist:
                    best, best_dist = i, dist
            if best is not None:
                per_block[best].append(ch)

        # text inside a figure (its labels) belongs to the figure, not to the lesson text
        text_blocks: List[PageItem] = []
        for rect, found in zip(blocks, per_block):
            if not found:
                continue
            center = fitz.Point((rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2)
            owner = next((f for f in figures if f.rect.contains(center)), None)
            if owner is not None:
                owner.chars.extend(found)
                continue
            text_blocks.append(PageItem(rect=rect, kind="text", chars=found))

        # the caption of a figure = the lowest line of text inside it
        for fig in figures:
            if fig.chars:
                lowest = max(c.cy for c in fig.chars)
                fig.caption = build_text([c for c in fig.chars if abs(c.cy - lowest) <= 4])
                fig.chars = []

        return self._merge_lines(text_blocks, bullets)

    @staticmethod
    def _line_segments(page: fitz.Page, max_gap: float = 12.0) -> List[fitz.Rect]:
        """Every line of text as a rectangle; a line is cut where there is a wide
        empty gap, so text from two columns on the same height is never mixed."""
        segments: List[fitz.Rect] = []
        for block in page.get_text("dict")["blocks"]:
            if block["type"] != 0:
                continue
            for line in block["lines"]:
                spans = [s for s in line["spans"] if s["text"].strip()]
                current: Optional[fitz.Rect] = None
                for span in sorted(spans, key=lambda s: s["bbox"][0]):
                    rect = fitz.Rect(span["bbox"])
                    if current is not None and rect.x0 - current.x1 <= max_gap:
                        current |= rect
                    else:
                        if current is not None:
                            segments.append(current)
                        current = fitz.Rect(rect)
                if current is not None:
                    segments.append(current)
        return segments

    @staticmethod
    def _find_bullets(page: fitz.Page) -> List[fitz.Point]:
        """Small drawn shapes (dots/squares) next to text = list bullets."""
        points = []
        for rect in page.cluster_drawings():
            if 3 <= rect.width <= 14 and 3 <= rect.height <= 14:
                points.append(fitz.Point((rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2))
        return points

    @staticmethod
    def _merge_lines(blocks: List[PageItem], bullets: List[fitz.Point]) -> List[PageItem]:
        """Joins the lines of one paragraph (PyMuPDF often gives one block per line)."""
        # a bullet belongs to the one line that is closest to it
        item_starts = set()
        for b in bullets:
            near = [
                blk for blk in blocks
                if abs(b.x - blk.rect.x1) <= 20 or abs(b.x - blk.rect.x0) <= 20
            ]
            if near:
                closest = min(near, key=lambda blk: abs((blk.rect.y0 + blk.rect.y1) / 2 - b.y))
                if abs((closest.rect.y0 + closest.rect.y1) / 2 - b.y) <= 8:
                    item_starts.add(id(closest))

        merged: List[PageItem] = []
        for block in sorted(blocks, key=lambda b: (b.rect.y0, -b.rect.x1)):
            target = None
            starts_item = id(block) in item_starts
            for para in ([] if starts_item else reversed(merged)):
                gap = block.rect.y0 - para.rect.y1
                if gap > 6:
                    break
                overlap = min(para.rect.x1, block.rect.x1) - max(para.rect.x0, block.rect.x0)
                narrow = min(para.rect.width, block.rect.width)
                ratio = block.rect.height / max(para.line_height, 1)
                if gap < 4 and overlap > 0.5 * narrow and 0.7 <= ratio <= 1.4:
                    target = para
                    break
            if target is None:
                merged.append(
                    PageItem(
                        rect=fitz.Rect(block.rect),
                        kind="text",
                        chars=list(block.chars),
                        line_height=block.rect.height,
                    )
                )
            else:
                target.rect = target.rect | block.rect
                target.chars.extend(block.chars)
        return merged

    # ---------------------------------------------------------- reading order
    @staticmethod
    def _reading_order(page: fitz.Page, items: List[PageItem]) -> List[PageItem]:
        """Top to bottom; inside a two-column area the right column (Arabic) comes first."""
        width = page.rect.width
        full = sorted([i for i in items if i.rect.width > 0.7 * width], key=lambda i: i.rect.y0)
        rest = [i for i in items if i not in full]

        keyed = []
        for k, item in enumerate(full):
            keyed.append(((k, 2, 0, item.rect.y0), item))
        for item in rest:
            band = sum(1 for f in full if f.rect.y1 <= item.rect.y0 + 2)
            column = 0 if (item.rect.x0 + item.rect.x1) / 2 > width / 2 else 1
            keyed.append(((band, 1, column, item.rect.y0), item))
        return [item for _, item in sorted(keyed, key=lambda t: t[0])]
