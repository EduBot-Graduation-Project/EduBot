import threading
import time
import pygame

from shared.storage import get_file_path

current_play_id = 0


def stop_audio():
    global current_play_id
    current_play_id += 1
    if pygame.mixer.get_init():
        pygame.mixer.music.stop()


def play_audio(audio_url: str, on_audio_finished=None):
    stop_audio()

    file_path = get_file_path(audio_url)
    if not file_path or not file_path.is_file():
        print(f"[AUDIO] File not found: {file_path or audio_url}")
        if on_audio_finished:
            on_audio_finished()
        return

    play_id = current_play_id

    try:
        if not pygame.mixer.get_init():
            pygame.mixer.init()
        pygame.mixer.music.load(str(file_path))
        pygame.mixer.music.play()
    except Exception as e:
        print(f"[AUDIO] Failed to play {file_path}: {e}")
        if on_audio_finished:
            on_audio_finished()
        return

    def wait_until_done():
        while play_id == current_play_id and pygame.mixer.music.get_busy():
            time.sleep(0.1)

        if play_id == current_play_id and on_audio_finished:
            on_audio_finished()

    threading.Thread(target=wait_until_done, daemon=True).start()
