"""Voice (text-to-speech). Owned by the teammate who works on the audio.

The AI service calls ONE function from this package, after the LLM step (api/service.py):

    def synthesize_lesson(lesson_id: str, pages: List[LessonPageDTO], storage) -> None

For every chunk it must save an mp3 with  storage.save_file("audios", f"p{page}_c{n}.mp3", data,
lesson_id=lesson_id)  and put the returned relative path in  chunk.audioUrl.
If an error is raised, the lesson is reported as failed (errors.tts).

Until this function exists, the service still works and audioUrl stays null.
"""
