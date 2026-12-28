import math
import random
import time
import pygame
from emotions.faces import (
    draw_curiosity,
    draw_encouragement,
    draw_neutral,
    draw_surprise,
)
from emotions.shapes import SCREEN
from shared.contracts import EmotionTypeEnum

WIDTH = 1024
HEIGHT = 600
FPS = 60
FULLSCREEN = False
WINDOW_TITLE = "EduBot - Emotion Display"

current_emotion = EmotionTypeEnum.Neutral


def set_emotion(emotion):
    global current_emotion
    if emotion in EmotionTypeEnum:
        current_emotion = emotion
    else:
        current_emotion = EmotionTypeEnum.Neutral


def draw_emotion(surface, emotion, blinking=False, gaze=(0, 0), float_y=0, t=0.0, font=None):
    surface.fill(SCREEN)
    if emotion == EmotionTypeEnum.Curiosity:
        draw_curiosity(surface, blinking, gaze, float_y, t, font)
    elif emotion == EmotionTypeEnum.Surprise:
        draw_surprise(surface, blinking, gaze, float_y)
    elif emotion == EmotionTypeEnum.Encouragement:
        draw_encouragement(surface, blinking, gaze, float_y)
    else:
        draw_neutral(surface, blinking, gaze, float_y)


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
        q_font = pygame.font.SysFont("segoeui", 82, bold=True)
        clock = pygame.time.Clock()
        running = True

        start_time = time.time()
        gaze_x, gaze_y = 0.0, 0.0
        target_gx, target_gy = 0.0, 0.0
        next_gaze_time = 2.0
        next_blink_time = 3.0
        blink_end = 0.0

        while running:
            t = time.time() - start_time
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

            if t > next_gaze_time:
                target_gx = random.uniform(-18, 18)
                target_gy = random.uniform(-9, 9)
                next_gaze_time = t + random.uniform(1.8, 3.6)

            gaze_x += (target_gx - gaze_x) * 0.08
            gaze_y += (target_gy - gaze_y) * 0.08

            if t > next_blink_time:
                blink_end = t + 0.14
                next_blink_time = t + random.uniform(2.8, 5.0)

            emotion = current_emotion
            is_blinking = emotion != EmotionTypeEnum.Surprise and t < blink_end
            float_y = math.sin(t * 2.2) * 5

            draw_emotion(canvas, emotion, is_blinking, (gaze_x, gaze_y), float_y, t, q_font)
            screen_size = screen.get_size()
            if screen_size != (WIDTH, HEIGHT):
                frame = pygame.transform.smoothscale(canvas, screen_size)
            else:
                frame = canvas
            screen.blit(frame, (0, 0))
            pygame.display.flip()

            clock.tick(FPS)
    finally:
        pygame.quit()