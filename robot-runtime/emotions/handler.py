import pygame
from emotions.faces import (
    draw_curiosity,
    draw_encouragement,
    draw_neutral,
    draw_surprise,
)
from emotions.shapes import SCREEN
from shared.contracts import EmotionTypeEnum

# Display settings
WIDTH = 1024
HEIGHT = 600
FPS = 30
FULLSCREEN = False
WINDOW_TITLE = "EduBot - Emotion Display"

# Starts on Neutral automatically before any event arrives
current_emotion = EmotionTypeEnum.Neutral


def set_emotion(emotion):
    global current_emotion
    if emotion in EmotionTypeEnum:
        current_emotion = emotion
    else:
        current_emotion = EmotionTypeEnum.Neutral


def draw_emotion(surface, emotion, blinking=False):
    surface.fill(SCREEN)
    if emotion == EmotionTypeEnum.Curiosity:
        draw_curiosity(surface, blinking)
    elif emotion == EmotionTypeEnum.Surprise:
        draw_surprise(surface, blinking)
    elif emotion == EmotionTypeEnum.Encouragement:
        draw_encouragement(surface)
    else:
        draw_neutral(surface, blinking)


# Open the window and draw the current emotion until closed
def run_display():
    pygame.init()
    try:
        if FULLSCREEN:
            screen = pygame.display.set_mode(
                (0, 0), pygame.FULLSCREEN | pygame.NOFRAME
            )
            pygame.mouse.set_visible(False)
        else:
            screen = pygame.display.set_mode((WIDTH, HEIGHT), pygame.RESIZABLE)

        pygame.display.set_caption(WINDOW_TITLE)
        canvas = pygame.Surface((WIDTH, HEIGHT))
        clock = pygame.time.Clock()
        running = True
        last_state = None

        while running:
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN and event.key == pygame.K_ESCAPE:
                    running = False
                elif event.type == pygame.VIDEORESIZE and not FULLSCREEN:
                    screen = pygame.display.set_mode(
                        (max(320, event.w), max(240, event.h)),
                        pygame.RESIZABLE,
                    )
                    last_state = None

            emotion = current_emotion
            is_blinking = (
                emotion != EmotionTypeEnum.Encouragement
                and (pygame.time.get_ticks() % 3500) > 3350
            )
            state = (emotion, is_blinking)
            if state != last_state:
                draw_emotion(canvas, emotion, is_blinking)
                screen_size = screen.get_size()
                if screen_size != (WIDTH, HEIGHT):
                    frame = pygame.transform.smoothscale(canvas, screen_size)
                else:
                    frame = canvas
                screen.blit(frame, (0, 0))
                pygame.display.flip()
                last_state = state

            clock.tick(FPS)
    finally:
        pygame.quit()
