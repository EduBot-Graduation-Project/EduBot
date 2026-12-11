"""Rewrites the speech of every chunk in Egyptian Arabic (and picks an emotion).

Input : the chunks of ONE page (boardText stays untouched, in Modern Standard Arabic).
Output: the same chunks with a new speechText + emotionTypeEnum.
If the AI fails or answers badly, the original text is kept, so the pipeline never breaks.
"""
import json
import logging
import os
import re
import time
from pathlib import Path
from typing import Dict, List, Optional

from dotenv import load_dotenv
from pydantic import BaseModel, ValidationError

from features.lessons.schemas import EmotionTypeEnum, GradeLevelEnum, LessonPageDTO

logger = logging.getLogger(__name__)

# ai/.env  (never commit this file)
load_dotenv(Path(__file__).resolve().parents[2] / ".env")

DEFAULT_MODEL = "gemini-3.8-flash"  # change with GEMINI_MODEL in .env if Google renames it

SYSTEM_PROMPT = """You write the spoken lines of a friendly robot teacher for Egyptian school students.
You get the chunks of one textbook page (Modern Standard Arabic). For EVERY chunk write what
the robot will SAY, in simple Egyptian colloquial Arabic (اللهجة المصرية).

Students level: {grade}.
Match vocabulary, sentence length and tone to this level:
Grade1-Grade6 = primary kids (very simple, playful), Grade7-Grade9 = preparatory,
Grade10-Grade12 = secondary teenagers (clear and respectful, not childish, no baby talk).

Rules:
- Use ONLY the facts in the given chunks. Never add new facts, numbers or examples.
- Keep scientific terms as they are (نواة، ميتوكوندريا...), you may add a short friendly phrase around them.
- The text will be read by a text-to-speech voice: no symbols, brackets, dashes or bullets.
  Write abbreviations the way they are pronounced (DNA = دي إن إيه, ATP = إيه تي بي).
- Short sentences. One chunk = one or two sentences, at most about 200 characters.
- A chunk that is only a title: say a short natural introduction of it.
- A chunk of type Image: introduce the figure in one sentence and ask the kids to look at it.
- The robot is warm and encouraging, but do not overdo it, and keep the tone right for the level.
- emotion must be one of: {emotions}
  Neutral = normal explanation, Curiosity = question or "did you know", Surprise = amazing fact,
  Encouragement = summary or motivation.

Answer with JSON only, no other text, in exactly this shape:
{{"items": [{{"orderIndex": 1, "speechText": "...", "emotion": "Neutral"}}]}}
Return one item for every orderIndex you received."""


class _Item(BaseModel):
    orderIndex: int
    speechText: str
    emotion: EmotionTypeEnum = EmotionTypeEnum.NEUTRAL


class _Result(BaseModel):
    items: List[_Item]


class EgyptianRewriter:
    def __init__(self, client=None, model: Optional[str] = None, retries: int = 5) -> None:
        if client is None:
            from google import genai  # imported here so tests can run without the package

            api_key = os.getenv("GEMINI_API_KEY")
            if not api_key:
                raise RuntimeError("GEMINI_API_KEY is missing. Put it in ai/.env")
            client = genai.Client(api_key=api_key)
        self.client = client
        self.model = model or os.getenv("GEMINI_MODEL", DEFAULT_MODEL)
        # optional second model, used if the first one is overloaded (503)
        self.fallback_model = os.getenv("GEMINI_FALLBACK_MODEL") or None
        self.retries = retries

    # ------------------------------------------------------------------ public
    def rewrite_page(self, page: LessonPageDTO, grade: Optional[GradeLevelEnum] = None) -> int:
        """Updates the chunks of the page in place. Returns how many were rewritten."""
        if not page.chunks:
            return 0

        try:
            result = self._ask(page, grade)
        except Exception as exc:  # network, quota, bad JSON ... keep the original text
            logger.error("Page %s: Egyptian rewrite failed, keeping original text: %s",
                         page.pageNumber, exc)
            return 0

        by_index: Dict[int, _Item] = {item.orderIndex: item for item in result.items}
        changed = 0
        for chunk in page.chunks:
            item = by_index.get(chunk.orderIndex)
            if item is None or not item.speechText.strip():
                logger.warning("Page %s chunk %s: no answer, kept original",
                               page.pageNumber, chunk.orderIndex)
                continue
            chunk.speechText = item.speechText.strip()
            chunk.emotionTypeEnum = item.emotion
            changed += 1
        return changed

    # ----------------------------------------------------------------- private
    def _ask(self, page: LessonPageDTO, grade: Optional[GradeLevelEnum]) -> _Result:
        payload = {
            "pageTitle": page.title,
            "chunks": [
                {
                    "orderIndex": c.orderIndex,
                    "type": c.chunkTypeEnum.value,
                    "text": c.boardText,
                }
                for c in page.chunks
            ],
        }
        prompt = (
            SYSTEM_PROMPT.format(
                emotions=", ".join(e.value for e in EmotionTypeEnum),
                grade=grade.value if grade else "not given (use a general school level)",
            )
            + "\n\nPage:\n"
            + json.dumps(payload, ensure_ascii=False)
        )

        models = [self.model] + ([self.fallback_model] if self.fallback_model else [])
        last_error: Optional[Exception] = None
        for model in models:
            for attempt in range(1, self.retries + 1):
                try:
                    response = self.client.models.generate_content(
                        model=model,
                        contents=prompt,
                        config={"response_mime_type": "application/json"},
                    )
                    return _parse(response.text)
                except (ValidationError, ValueError) as exc:  # bad answer: ask again
                    last_error = exc
                except Exception as exc:  # 503 / 429 / network: wait longer each time
                    last_error = exc
                    time.sleep(min(5 * 2 ** (attempt - 1), 30))
                logger.warning("Page %s: %s attempt %d failed: %s",
                               page.pageNumber, model, attempt, last_error)
        raise RuntimeError(f"all attempts failed: {last_error}")


def _parse(text: str) -> _Result:
    text = (text or "").strip()
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text)  # remove ```json fences if any
    return _Result.model_validate_json(text)
