
import uuid
import subprocess
from pathlib import Path


class AudioStorage:

    def __init__(self, storage_dir: str = "audio"):
        self.storage_dir = Path(storage_dir)
        self.storage_dir.mkdir(parents=True, exist_ok=True)

    def save(self, audio_data: bytes) -> str:
        """Convert WAV audio bytes to MP3 and save the file."""

        result = subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i", "pipe:0",
                "-codec:a", "libmp3lame",
                "-b:a", "192k",
                "-f", "mp3",
                "pipe:1"
            ],
            input=audio_data,
            capture_output=True,
            check=True
        )

        file_name = f"{uuid.uuid4()}.mp3"
        file_path = self.storage_dir / file_name
        file_path.write_bytes(result.stdout)

        return file_name

    def get_path(self, file_name: str) -> Path:
        if Path(file_name).name != file_name:
            raise ValueError("Invalid file name")

        file_path = self.storage_dir / file_name

        if not file_path.is_file():
            raise FileNotFoundError("Audio file not found")

        return file_path

    def merge_wav_files(self, file_names: list[str]) -> str:
        """Merge MP3 files into one MP3 file."""

        if not file_names:
            raise ValueError("No audio files to merge")

        command = ["ffmpeg", "-y"]

        for file_name in file_names:
            file_path = self.get_path(file_name)
            command.extend(["-i", str(file_path)])

        inputs = "".join(
            f"[{index}:a]"
            for index in range(len(file_names))
        )

        filter_complex = (
            f"{inputs}concat=n={len(file_names)}:v=0:a=1[out]"
        )

        command.extend([
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-codec:a", "libmp3lame",
            "-b:a", "192k",
            "-f", "mp3",
            "pipe:1"
        ])

        result = subprocess.run(
            command,
            capture_output=True,
            check=True
        )

        file_name = f"{uuid.uuid4()}.mp3"
        file_path = self.storage_dir / file_name
        file_path.write_bytes(result.stdout)

        return file_name
