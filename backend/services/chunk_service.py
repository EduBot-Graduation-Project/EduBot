
import time

from backend.services.lesson_reader import LessonReader
from backend.services.speech_service import SpeechService


class ChunkService:

    def __init__(
        self,
        lesson_reader: LessonReader,
        speech_service: SpeechService
    ):
        self.lesson_reader = lesson_reader
        self.speech_service = speech_service

    def prepare_speech_text(self, chunk):
        return chunk.get("speechText", "").strip()

    def generate_chunk_audio(
        self,
        chunk_id: int,
        voice_name: str = "Puck"
    ) -> dict:

        chunks = self.lesson_reader.get_chunks()

        chunk = next(
            (
                item for item in chunks
                if item.get("orderIndex") == chunk_id
            ),
            None
        )

        if chunk is None:
            raise ValueError("Lecture chunk not found")

        speech_text = self.prepare_speech_text(chunk)

        if not speech_text:
            raise ValueError("Chunk has no speech text")

        print(f"Starting chunk {chunk_id}...", flush=True)

        file_name = self.speech_service.generate_speech(
            text=speech_text,
            voice_name=voice_name
        )

        print(f"Finished chunk {chunk_id}", flush=True)

        return {
            "chunk_id": chunk["orderIndex"],
            "audio_file": file_name
        }

    def generate_lesson_audio(
        self,
        voice_name: str = "Puck",
        chunks_per_group: int = 5
    ) -> dict:

        chunks = self.lesson_reader.get_chunks()

        speech_texts = [
            self.prepare_speech_text(chunk)
            for chunk in chunks
        ]

        speech_texts = [
            text for text in speech_texts if text
        ]

        if not speech_texts:
            raise ValueError("Lesson has no speech text")

        groups = [
            speech_texts[i:i + chunks_per_group]
            for i in range(0, len(speech_texts), chunks_per_group)
        ]

        part_files = []

        for index, group in enumerate(groups, start=1):

            combined_text = "\n\n".join(group)

            print(
                f"Generating audio part {index}/{len(groups)}...",
                flush=True
            )

            file_name = self.speech_service.generate_speech(
                text=combined_text,
                voice_name=voice_name
            )

            part_files.append(file_name)

            print(
                f"Finished audio part {index}: {file_name}",
                flush=True
            )

            if index < len(groups):
                time.sleep(21)

        final_file = self.speech_service.storage.merge_wav_files(
            part_files
        )

        return {
            "message": "Lesson audio generated successfully",
            "voice": voice_name,
            "total_chunks": len(speech_texts),
            "total_parts": len(part_files),
            "part_files": part_files,
            "final_audio": final_file
        }
