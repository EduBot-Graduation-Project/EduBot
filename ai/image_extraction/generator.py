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

    def _generate_with_gemini(self, prompt: str) -> bytes | None:
        response = self.client.models.generate_content(
            model=self.model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_modalities=["IMAGE"],
            ),
        )
        for part in response.candidates[0].content.parts:
            if getattr(part, "inline_data", None) and part.inline_data.data:
                return part.inline_data.data
        return None

    def _generate_with_pollinations(self, prompt: str) -> bytes | None:
        clean_prompt = " ".join(
            prompt.replace("**", "").replace("*", "").replace("-", " ").split()
        )[:180]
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