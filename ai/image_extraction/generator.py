import logging
import os
from urllib.parse import quote

import httpx
from google import genai
from google.genai import types

logger = logging.getLogger(__name__)


class AiImageGenerator:
    """Tries Gemini Developer API first, then falls back to Pollinations free API."""

    def __init__(self, model: str = "gemini-2.5-flash-image") -> None:
        self.model = os.getenv("GEMINI_IMAGE_MODEL", model)
        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        self.client = genai.Client(api_key=api_key) if api_key else genai.Client()

    def _clean_topic(self, prompt: str) -> str:
        return " ".join(
            prompt.replace("**", "").replace("*", "").replace("#", "").replace("-", " ").split()
        )

    def _build_gemini_prompt(self, prompt: str) -> str:
        topic = self._clean_topic(prompt)[:400]
        return (
            "Create a clean, clear, high-resolution educational illustration for a classroom presentation slide. "
            f"Topic to visualize: {topic}. "
            "Style: modern flat vector textbook diagram, balanced composition, soft harmonious colors, "
            "solid pure white background so it blends cleanly on the board. "
            "Strict rule: NO text, NO words, NO letters, NO numbers, NO labels, NO watermarks, NO clutter inside the image."
        )

    def _build_pollinations_prompt(self, prompt: str) -> str:
        topic = self._clean_topic(prompt)[:140]
        return f"{topic}, clean flat vector educational illustration, white background, no text, no labels"

    def _generate_with_gemini(self, prompt: str) -> bytes | None:
        full_prompt = self._build_gemini_prompt(prompt)
        response = self.client.models.generate_content(
            model=self.model,
            contents=full_prompt,
            config=types.GenerateContentConfig(
                response_modalities=["IMAGE"],
                image_config=types.ImageConfig(
                    aspect_ratio="16:9",
                ),
            ),
        )
        for part in response.candidates[0].content.parts:
            if getattr(part, "inline_data", None) and part.inline_data.data:
                return part.inline_data.data
        return None

    def _generate_with_pollinations(self, prompt: str) -> bytes | None:
        clean_prompt = self._build_pollinations_prompt(prompt)
        url = (
            f"https://image.pollinations.ai/prompt/{quote(clean_prompt)}"
            "?width=768&height=512&nologo=true"
        )
        response = httpx.get(url, timeout=30.0, follow_redirects=True)
        response.raise_for_status()
        return response.content

    def generate(self, prompt: str) -> bytes | None:
        try:
            data = self._generate_with_gemini(prompt)
            if data:
                return data
        except Exception as exc:
            logger.warning("Gemini image generation failed, falling back to Pollinations: %s", exc)

        try:
            return self._generate_with_pollinations(prompt)
        except Exception as exc:
            logger.warning("Pollinations image generation failed: %s", exc)
            return None