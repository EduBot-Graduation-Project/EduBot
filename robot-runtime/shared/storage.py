from pathlib import Path

from core.config import STORAGE_BASE_PATH


def get_file_path(file_path:str):
    if not file_path:
        return None
    clean_path=file_path.strip().lstrip("/\\")
    if not clean_path:
        return None
    full_path= Path(STORAGE_BASE_PATH) / clean_path
    return full_path
