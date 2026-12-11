"""Reads the letters of a PDF page together with their positions (pdfminer).

Why not PyMuPDF for the text? Some PDFs (like the ones Chrome creates with the
Cairo font) store Arabic letter pairs such as "لا" or "ير" as one ligature glyph.
PyMuPDF splits those pairs in the wrong order ("غير" -> "غري"). pdfminer keeps the
ligature as one character, and TextCleaner (NFKC) turns it back into the right letters.

pdfminer also tells us where every letter is, so we can rebuild the reading
order ourselves: Arabic is written from right to left.
"""
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import List

from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar, LTContainer, LTPage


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


def build_text(chars: List[Char]) -> str:
    """Turns the letters of one text area into a string in Arabic reading order."""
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
        # 2) right to left; add a space where there is a clear gap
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
