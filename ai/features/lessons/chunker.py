import re
from typing import List
from .schemas import ChunkTypeEnum


class ContentChunker:
    _SENTENCE_SPLIT_PATTERN = re.compile(r"(?<=[.?!؟؛])\s+")
    _MATH_TOKEN_PATTERN = re.compile(
        r"(=|\+|\-|\*|\/|\^|√|∑|∫|≈|≠|≤|≥|\d+\s*[xXyYzZ])"
    )

    def __init__(self, max_chars: int = 280) -> None:
        self.max_chars = max_chars

    def detect_type(self, text: str) -> ChunkTypeEnum:
        math_matches = len(self._MATH_TOKEN_PATTERN.findall(text))
        if math_matches >= 2 and len(text) < 200:
            return ChunkTypeEnum.EQUATION
        return ChunkTypeEnum.TEXT

    def split_text(self, clean_text: str) -> List[str]:
        if not clean_text:
            return []

        sentences = self._SENTENCE_SPLIT_PATTERN.split(clean_text)
        chunks: List[str] = []
        buffer = ""

        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence:
                continue

            if len(buffer) + len(sentence) + 1 <= self.max_chars:
                buffer = f"{buffer} {sentence}".strip()
            else:
                if buffer:
                    chunks.append(buffer)
                buffer = sentence

        if buffer:
            chunks.append(buffer)

        return chunks