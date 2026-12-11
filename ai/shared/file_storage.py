"""File storage: ONE place that knows where the files live.

Everything lives under one root folder, the same folder the backend uses
(appsettings.json -> Storage:RootPath). The path is written in ai/.env:

    EDUBOT_STORAGE_ROOT=C:\\File_Storage

Inside the root:

    lessons/            uploaded lesson files (written by the backend)
    images/<lessonId>/  pictures cut out of the lessons   -> images/<lessonId>/p1_img1.png
    audios/<lessonId>/  voice files made by the TTS       -> audios/<lessonId>/p1_c3.mp3

The paths we put in the JSON are always RELATIVE to the root ("images/..."), because the
backend, the board and the robot read the files straight from the shared folder.

Simple use (3 functions):

    from shared.file_storage import save_file, get_file, delete_file

    rel = save_file("audios", "p1_c1.mp3", mp3_bytes, lesson_id="123")   # -> "audios/123/p1_c1.mp3"
    path = get_file(rel)                                                  # full Path, or FileNotFoundError
    delete_file(rel)                                                      # True if it was deleted
"""
import os
import re
from pathlib import Path, PurePosixPath
from typing import Optional
from urllib.parse import urlparse

from dotenv import load_dotenv

AI_DIR = Path(__file__).resolve().parents[1]  # .../EduBot/ai
load_dotenv(AI_DIR / ".env")

_SAFE_NAME = re.compile(r"^[A-Za-z0-9._-]+$")


class FileStorage:
    LESSONS = "lessons"
    IMAGES = "images"
    AUDIOS = "audios"
    FOLDERS = (LESSONS, IMAGES, AUDIOS)

    def __init__(self, root: Path) -> None:
        self.root = Path(root).expanduser().resolve()
        for name in self.FOLDERS:
            (self.root / name).mkdir(parents=True, exist_ok=True)

    # ---------------------------------------------------------------- 3 main functions
    def save_file(self, folder: str, filename: str, data: bytes, lesson_id: Optional[str] = None) -> str:
        """Saves bytes in <root>/<folder>[/<lesson_id>]/<filename>. Returns the relative path."""
        if folder not in self.FOLDERS:
            raise ValueError(f"folder must be one of {self.FOLDERS}, not {folder!r}")
        target_dir = self.root / folder
        if lesson_id is not None:
            target_dir = target_dir / self._safe(lesson_id)
        target_dir.mkdir(parents=True, exist_ok=True)
        path = target_dir / self._safe(filename)
        path.write_bytes(data)
        return self.relative_path(path)

    def get_file(self, relative_path: str) -> Path:
        """Full path of a stored file. Raises FileNotFoundError if it is not there."""
        path = self._inside_root(relative_path)
        if not path.is_file():
            raise FileNotFoundError(f"File not found in storage: {relative_path}")
        return path

    def delete_file(self, relative_path: str) -> bool:
        """Deletes a stored file (and its lesson folder if it became empty).
        Returns True if a file was deleted, False if it did not exist."""
        path = self._inside_root(relative_path)
        if not path.is_file():
            return False
        path.unlink()
        parent = path.parent
        if parent.parent.parent == self.root and not any(parent.iterdir()):
            parent.rmdir()  # images/<lessonId>/ is empty now
        return True

    # ---------------------------------------------------------------- helpers
    def resolve_lesson_file(self, file_ref: str) -> Path:
        """Finds an uploaded lesson from what the backend sends in fileUrl.

        file_ref is normally "lessons/<guid>.pdf". A bare name, an absolute path or a full URL
        also work: only the file NAME is used, and it is searched inside <root>/lessons.
        """
        path_part = urlparse(file_ref).path if "://" in file_ref else file_ref
        name = PurePosixPath(path_part.replace("\\", "/")).name
        if not name or not _SAFE_NAME.match(name):
            raise ValueError(f"Bad lesson file name: {file_ref!r}")
        path = self.lessons_dir / name
        if not path.is_file():
            raise FileNotFoundError(f"Lesson file not found in storage: {self.LESSONS}/{name}")
        return path

    def relative_path(self, path: Path) -> str:
        """What goes into imageUrl / audioUrl, e.g. images/<lessonId>/p1_img1.png"""
        return Path(path).resolve().relative_to(self.root).as_posix()

    @property
    def lessons_dir(self) -> Path:
        return self.root / self.LESSONS

    # ---------------------------------------------------------------- private
    def _inside_root(self, relative_path: str) -> Path:
        """Turns a relative path into a full path, and refuses anything outside the 3 folders."""
        rel = PurePosixPath(str(relative_path).replace("\\", "/"))
        if rel.is_absolute() or ".." in rel.parts or not rel.parts or rel.parts[0] not in self.FOLDERS:
            raise ValueError(f"Not a valid storage path: {relative_path!r}")
        path = (self.root / rel).resolve()
        path.relative_to(self.root)  # raises ValueError if it escaped (e.g. through a link)
        return path

    @staticmethod
    def _safe(name: str) -> str:
        if not _SAFE_NAME.match(name) or name in (".", ".."):
            raise ValueError(f"Unsafe name: {name!r}")
        return name


# The storage of this computer: the root comes from ai/.env (EDUBOT_STORAGE_ROOT).
storage = FileStorage(Path(os.getenv("EDUBOT_STORAGE_ROOT") or AI_DIR.parent / "storage"))


def save_file(folder: str, filename: str, data: bytes, lesson_id: Optional[str] = None) -> str:
    return storage.save_file(folder, filename, data, lesson_id)


def get_file(relative_path: str) -> Path:
    return storage.get_file(relative_path)


def delete_file(relative_path: str) -> bool:
    return storage.delete_file(relative_path)
