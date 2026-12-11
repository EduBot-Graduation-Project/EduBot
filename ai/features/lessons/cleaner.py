import re
import unicodedata


class TextCleaner:
    _CONTROL_CHARS_PATTERN = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
    # invisible direction marks (RTL/LTR) that PDFs add around Arabic text
    _BIDI_MARKS_PATTERN = re.compile(r"[‎‏‪-‮⁦-⁩]")
    _MULTI_WHITESPACE_PATTERN = re.compile(r"\s+")
    _ARABIC_TATWEEL_PATTERN = re.compile(r"ـ+")
    _SPACE_BEFORE_PUNCT_PATTERN = re.compile(r"\s+([.،؛؟!:])")

    @classmethod
    def clean(cls, raw_text: str) -> str:
        if not raw_text:
            return ""

        # NFKC turns Arabic "presentation forms" (ﻟ ﻻ ﲑ ...) into normal letters
        text = unicodedata.normalize("NFKC", raw_text)
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        text = " ".join(lines)
        text = cls._BIDI_MARKS_PATTERN.sub("", text)
        text = cls._CONTROL_CHARS_PATTERN.sub("", text)
        text = cls._ARABIC_TATWEEL_PATTERN.sub("", text)
        text = cls._MULTI_WHITESPACE_PATTERN.sub(" ", text)
        text = cls._SPACE_BEFORE_PUNCT_PATTERN.sub(r"\1", text)
        return text.strip()
