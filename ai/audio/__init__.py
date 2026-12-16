"""Voice (text-to-speech) of the lesson pipeline.

api/service.py calls ONE function from this package, after the LLM step:

    synthesize_lesson(lesson_id: str, pages: List[LessonPageDTO], storage) -> None

For every chunk it creates an mp3 from speechText with Gemini TTS, saves it as
audios/<lessonId>/p<page>_c<chunk>.mp3 and puts that relative path in chunk.audioUrl.
If an error is raised, the lesson is reported as failed (errors.tts).

    synthesizer.py   everything of the voice step: Gemini TTS call, WAV -> MP3 (FFmpeg), synthesize_lesson
"""
from .synthesizer import synthesize_lesson

__all__ = ["synthesize_lesson"]
