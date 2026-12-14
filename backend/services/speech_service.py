
from backend.providers.gemini_provider import GeminiTTSProvider
from backend.storage.audio_storage import AudioStorage


class SpeechService:

    def __init__(
        self,
        provider: GeminiTTSProvider,
        storage: AudioStorage
    ):
        self.provider = provider
        self.storage = storage

    def generate_speech(
        self,
        text: str,
        voice_name: str = "Puck"
    ) -> str:

        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        audio_data = self.provider.generate_audio(
            text=text,
            voice_name=voice_name
        )

        return self.storage.save(audio_data)
