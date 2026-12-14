
import base64
import io
import re
import wave

from google import genai
from google.genai import types


class GeminiTTSProvider:

    MODELS = [
        "gemini-3.8-flash-lite-tts",
        "gemini-3.8-flash-tts",
    ]

    RETRYABLE_STATUS_CODES = {429, 500, 502, 503, 504}

    def __init__(self, api_key: str):
        self.client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                api_version="v1beta",
                retry_options=types.HttpRetryOptions(
                    attempts=1
                ),
            ),
        )

    @staticmethod
    def _get_status_code(error):
        """Extract HTTP status code from Google GenAI SDK errors."""

        for attribute in ("code", "status_code"):
            value = getattr(error, attribute, None)

            if value is not None:
                try:
                    return int(value)
                except (TypeError, ValueError):
                    pass

        response = getattr(error, "response", None)

        if response is not None:
            for attribute in ("status_code", "status"):
                value = getattr(response, attribute, None)

                if value is not None:
                    try:
                        return int(value)
                    except (TypeError, ValueError):
                        pass

        message_parts = [str(error)]

        for attribute in ("message", "status", "details", "args"):
            value = getattr(error, attribute, None)

            if value is not None:
                message_parts.append(str(value))

        message = " ".join(message_parts).upper()

        if any(term in message for term in (
            "RESOURCE_EXHAUSTED",
            "TOO_MANY_REQUESTS",
            "RATE_LIMIT_EXCEEDED",
            "QUOTA_EXCEEDED",
        )):
            return 429

        match = re.search(
            r"\b(429|500|502|503|504)\b",
            message,
        )

        if match:
            return int(match.group(1))

        return None

    @staticmethod
    def _convert_to_wav(audio_data: bytes) -> bytes:
        """Return WAV data, wrapping raw PCM when necessary."""

        if audio_data.startswith(b"RIFF"):
            return audio_data

        wav_buffer = io.BytesIO()

        with wave.open(wav_buffer, "wb") as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(24000)
            wav_file.writeframes(audio_data)

        return wav_buffer.getvalue()

    def generate_audio(
        self,
        text: str,
        voice_name: str = "Puck",
    ) -> bytes:

        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        last_error = None

        for index, model_name in enumerate(self.MODELS):

            print(
                f"\nTrying TTS model: {model_name}",
                flush=True,
            )

            try:
                interaction = self.client.interactions.create(
                    model=model_name,
                    input=[
                        {
                            "type": "user_input",
                            "content": [
                                {
                                    "type": "text",
                                    "text": text,
                                    "annotations": [
                                        {
                                            "type": "speech_metadata",
                                            "style": (
                                                "Natural Egyptian Arabic male narration. "
                                                "Warm, calm, confident and friendly, like "
                                                "a university teacher explaining a lecture. "
                                                "Use clear Egyptian Arabic pronunciation, "
                                                "crisp articulation, moderate speaking speed, "
                                                "and natural pauses between ideas. "
                                                "Pronounce English and scientific terms "
                                                "clearly and accurately. Avoid rushing "
                                                "or mumbling. Keep the delivery consistent "
                                                "and easy to understand."
                                            ),
                                        }
                                    ],
                                }
                            ],
                        }
                    ],
                    response_format={"type": "audio"},
                    generation_config={
                        "speech_config": [
                            {"voice": voice_name}
                        ]
                    },
                )

                output_audio = interaction.output_audio

                if output_audio is None or not output_audio.data:
                    raise RuntimeError(
                        "Gemini did not return audio data"
                    )

                audio_data = base64.b64decode(output_audio.data)
                wav_data = self._convert_to_wav(audio_data)

                print(
                    f"Audio generated successfully using {model_name}",
                    flush=True,
                )

                return wav_data

            except Exception as error:
                last_error = error
                status_code = self._get_status_code(error)

                print(
                    f"Model failed: {model_name}",
                    flush=True,
                )
                print(
                    f"Error type: {type(error).__name__}",
                    flush=True,
                )
                print(
                    f"Detected status code: {status_code}",
                    flush=True,
                )
                print(
                    f"Error details: {error}",
                    flush=True,
                )

                has_next_model = index < len(self.MODELS) - 1

                if (
                    status_code in self.RETRYABLE_STATUS_CODES
                    and has_next_model
                ):
                    next_model = self.MODELS[index + 1]

                    print(
                        f"Switching automatically to: {next_model}",
                        flush=True,
                    )
                    continue

                if has_next_model:
                    print(
                        "Error is not retryable. Automatic switching stopped.",
                        flush=True,
                    )

                raise

        raise last_error or RuntimeError(
            "All TTS models failed"
        )
