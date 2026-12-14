
import json
from pathlib import Path


class LessonReader:

    def __init__(self, file_path="data/lesson.chunks.json"):
        self.file_path = Path(file_path)

    def load_lesson(self):
        if not self.file_path.exists():
            raise FileNotFoundError(
                f"Lesson file not found: {self.file_path}"
            )

        with self.file_path.open("r", encoding="utf-8") as file:
            return json.load(file)

    def get_chunks(self):
        lesson = self.load_lesson()

        chunks = []

        for page in lesson.get("lessonPages", []):
            page_chunks = page.get("lessonChunks", [])

            for chunk in page_chunks:
                chunks.append(chunk)

        return sorted(
            chunks,
            key=lambda chunk: chunk.get("orderIndex", 0)
        )

    def get_speech_texts(self):
        return [
            chunk["speechText"]
            for chunk in self.get_chunks()
            if chunk.get("speechText", "").strip()
        ]