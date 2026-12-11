from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

AI_DIR = Path(__file__).resolve().parents[2]  # .../EduBot/ai


class PipelineSettings(BaseSettings):
    # Reads ai/.env and environment variables that start with EDUBOT_
    model_config = SettingsConfigDict(
        env_prefix="EDUBOT_", env_file=AI_DIR / ".env", extra="ignore"
    )

    api_timeout_seconds: int = 30
    max_chunk_chars: int = 280
    min_image_size: int = 100  # embedded pictures smaller than this (pixels) are ignored
    min_figure_size: float = 100  # vector drawings smaller than this (PDF points) are ignored
    figure_dpi: int = 150  # quality of the figure PNG
    default_emotion: str = "Neutral"


settings = PipelineSettings()
