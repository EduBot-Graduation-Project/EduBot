"""Reads the TEXT of a lesson PDF, page by page. Nothing else: no pictures, no chunks.

The file has two parts:
  1) Letters  : read the letters of a page with their positions (pdfminer) and turn the letters of
                one text area into a string. Arabic lines are read from right to left, English
                lines from left to right.
                Why not PyMuPDF for the text? Some PDFs (like the ones Chrome creates with the Cairo
                font) store Arabic letter pairs such as "لا" or "ير" as one ligature glyph. PyMuPDF
                splits those pairs in the wrong order ("غير" -> "غري"). pdfminer keeps the ligature
                as one character, and NFKC turns it back into the right letters.
  2) Page     : find the paragraphs of the page (PyMuPDF), put them in reading order (two columns:
                right column first for Arabic, left column first for English), turn each one into
                text with part 1, and clean it.

The text is returned in reading order, one paragraph per line. The LLM turns it into the final JSON.
"""
import logging
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import List, Optional

import pymupdf as fitz
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar, LTContainer, LTPage

logger = logging.getLogger(__name__)


# =====================================================================================
# Part 1: letters -> text
# =====================================================================================
@dataclass
class Char:
    text: str
    x0: float
    x1: float
    top: float  # distance from the top of the page (same direction as PyMuPDF)
    bottom: float
    size: float

    @property
    def cx(self) -> float:
        return (self.x0 + self.x1) / 2

    @property
    def cy(self) -> float:
        return (self.top + self.bottom) / 2


# a gap wider than this (x font size) between two letters is a space
WORD_GAP = 0.12
_MIRROR = str.maketrans("()[]{}<>«»", ")(][}{><»«")
_LATIN_OR_DIGIT = re.compile(r"[A-Za-z0-9]")


def read_chars(pdf_path: Path, page_index: int) -> List[Char]:
    chars: List[Char] = []

    def walk(obj, page_height: float) -> None:
        if isinstance(obj, LTChar):
            text = unicodedata.normalize("NFKC", obj.get_text())
            chars.append(
                Char(text, obj.x0, obj.x1, page_height - obj.y1, page_height - obj.y0, obj.size)
            )
        elif isinstance(obj, LTContainer):
            for child in obj:
                walk(child, page_height)

    for page in extract_pages(str(pdf_path), page_numbers=[page_index]):
        assert isinstance(page, LTPage)
        walk(page, page.height)
    return chars


def is_rtl(chars: List[Char]) -> bool:
    """True if the letters are mostly Arabic (right to left), False for English or numbers."""
    arabic = latin = 0
    for c in chars:
        first = c.text[:1]
        if "؀" <= first <= "ۿ" or "ݐ" <= first <= "ݿ" or "ࢠ" <= first <= "ࣿ":
            arabic += 1
        elif first.isascii() and first.isalpha():
            latin += 1
    return arabic > 0 and arabic >= latin


def build_text(chars: List[Char]) -> str:
    """Turns the letters of one text area into a string in reading order (Arabic or English)."""
    if not chars:
        return ""

    # 1) group letters into lines (same height)
    lines: List[List[Char]] = []
    for ch in sorted(chars, key=lambda c: c.cy):
        if lines and abs(ch.cy - _line_center(lines[-1])) <= 0.5 * max(ch.size, 1):
            lines[-1].append(ch)
        else:
            lines.append([ch])

    out = []
    for line in lines:
        line = _attach_marks(line)
        if not is_rtl(line):  # English / numbers: left to right
            ordered = sorted(line, key=lambda c: c.cx)
            text = ""
            for i, ch in enumerate(ordered):
                if i > 0:
                    gap = ch.x0 - ordered[i - 1].x1
                    if gap > WORD_GAP * max(ch.size, 1) and not (
                        text.endswith(" ") or ch.text.isspace()
                    ):
                        text += " "
                text += ch.text
            out.append(text)
            continue
        # 2) Arabic: right to left; add a space where there is a clear gap
        ordered = sorted(line, key=lambda c: c.cx, reverse=True)
        pieces: List[str] = []
        for i, ch in enumerate(ordered):
            if i > 0:
                gap = ordered[i - 1].x0 - ch.x1
                if gap > WORD_GAP * max(ch.size, 1) and not (
                    pieces[-1].isspace() or ch.text.isspace()
                ):
                    pieces.append(" ")
            pieces.append(ch.text)
        out.append(_fix_ltr_runs(pieces))
    return "\n".join(out)


def _attach_marks(line: List[Char]) -> List[Char]:
    """Diacritics (fatha, shadda...) are separate characters: glue each one to its letter."""
    bases = [c for c in line if unicodedata.category(c.text[:1] or " ") != "Mn"]
    marks = [c for c in line if unicodedata.category(c.text[:1] or " ") == "Mn"]
    if not bases:
        return line
    extra = {id(b): "" for b in bases}
    for mark in marks:
        nearest = min(bases, key=lambda b: abs(b.cx - mark.cx))
        extra[id(nearest)] += mark.text
    return [
        Char(b.text + extra[id(b)], b.x0, b.x1, b.top, b.bottom, b.size) for b in bases
    ]


def _line_center(line: List[Char]) -> float:
    return sum(c.cy for c in line) / len(line)


def _fix_ltr_runs(pieces: List[str]) -> str:
    """English words and numbers are written left to right: flip them back."""
    result: List[str] = []
    run: List[str] = []
    for piece in pieces:
        if _LATIN_OR_DIGIT.fullmatch(piece[:1] or " ") and len(piece) == 1:
            run.append(piece)
        else:
            if run:
                result.extend(reversed(run))
                run = []
            result.append(piece)
    if run:
        result.extend(reversed(run))
    # brackets were drawn as seen on the page; in reading order they are the other way round
    return "".join(result).translate(_MIRROR)


# =====================================================================================
# Part 2: page -> paragraphs -> text of every page
# =====================================================================================
_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_BIDI_MARKS = re.compile(r"[\u200e\u200f\u202a-\u202e\u2066-\u2069]")  # invisible direction marks
_TATWEEL = re.compile(r"ـ+")
_SPACES = re.compile(r"\s+")
_SPACE_BEFORE_PUNCT = re.compile(r"\s+([.،؛؟!:])")


def clean_text(raw: str) -> str:
    """Normal letters (NFKC), no invisible marks, one space between words."""
    if not raw:
        return ""
    text = unicodedata.normalize("NFKC", raw)  # Arabic presentation forms -> normal letters
    text = " ".join(line.strip() for line in text.splitlines() if line.strip())
    text = _BIDI_MARKS.sub("", text)
    text = _CONTROL_CHARS.sub("", text)
    text = _TATWEEL.sub("", text)
    text = _SPACES.sub(" ", text)
    text = _SPACE_BEFORE_PUNCT.sub(r"\1", text)
    return text.strip()


@dataclass
class PageText:
    pageNumber: int
    text: str  # clean paragraphs, one per line ("" if the page has no text)


@dataclass
class PageItem:
    """One paragraph of the page (position + letters)."""

    rect: fitz.Rect
    kind: str = "text"
    chars: List[Char] = field(default_factory=list)
    line_height: float = 0.0


class PdfTextExtractor:
    def extract(self, pdf_path: Path) -> List[PageText]:
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")

        pages: List[PageText] = []
        with fitz.open(str(pdf_path)) as doc:
            for page_index in range(len(doc)):
                pages.append(self._page_text(doc[page_index], pdf_path, page_index))

        logger.info(
            "Text extracted: %d pages, %d with text",
            len(pages), sum(1 for p in pages if p.text),
        )
        return pages

    def _page_text(self, page: fitz.Page, pdf_path: Path, page_index: int) -> PageText:
        paragraphs = self._find_paragraphs(page, pdf_path, page_index)
        items = self._reading_order(page, paragraphs)
        lines = [clean_text(build_text(item.chars)) for item in items]
        return PageText(pageNumber=page_index + 1, text="\n".join(line for line in lines if line))

    # ----------------------------------------------------------- paragraphs
    def _find_paragraphs(
        self,
        page: fitz.Page,
        pdf_path: Path,
        page_index: int,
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

        text_blocks = [
            PageItem(rect=rect, chars=found) for rect, found in zip(blocks, per_block) if found
        ]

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
        """Top to bottom; inside a two-column area the right column comes first for Arabic,
        the left column first for English."""
        width = page.rect.width
        rtl = is_rtl([c for i in items for c in i.chars])
        full = sorted([i for i in items if i.rect.width > 0.7 * width], key=lambda i: i.rect.y0)
        rest = [i for i in items if i not in full]

        keyed = []
        for k, item in enumerate(full):
            keyed.append(((k, 2, 0, item.rect.y0), item))
        for item in rest:
            band = sum(1 for f in full if f.rect.y1 <= item.rect.y0 + 2)
            on_right = (item.rect.x0 + item.rect.x1) / 2 > width / 2
            column = 0 if on_right == rtl else 1
            keyed.append(((band, 1, column, item.rect.y0), item))
        return [item for _, item in sorted(keyed, key=lambda t: t[0])]