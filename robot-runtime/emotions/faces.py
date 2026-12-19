import pygame
from emotions.shapes import CYAN, CYAN_DARK, arc_points, draw_curve

LEFT_EYE = (390, 286)
RIGHT_EYE = (634, 286)


def draw_led_eye(surface, center, width=110, height=130, radius=34, blinking=False):
    if blinking:
        height = 14
        radius = 7

    rect = pygame.Rect(0, 0, width, height)
    rect.center = center

    # Outer glow
    pygame.draw.rect(surface, CYAN_DARK, rect.inflate(12, 12), border_radius=radius + 6)
    # Main eye
    pygame.draw.rect(surface, CYAN, rect, border_radius=radius)


def draw_neutral(surface, blinking=False):
    for center in (LEFT_EYE, RIGHT_EYE):
        draw_led_eye(surface, center, blinking=blinking)


def draw_curiosity(surface, blinking=False):
    draw_led_eye(
        surface,
        (LEFT_EYE[0] + 18, LEFT_EYE[1] + 12),
        width=106,
        height=82,
        radius=28,
        blinking=blinking,
    )
    draw_led_eye(
        surface,
        (RIGHT_EYE[0] + 18, RIGHT_EYE[1] - 10),
        width=120,
        height=144,
        radius=38,
        blinking=blinking,
    )


def draw_surprise(surface, blinking=False):
    for cx, cy in (LEFT_EYE, RIGHT_EYE):
        draw_led_eye(
            surface,
            (cx, cy - 10),
            width=128,
            height=158,
            radius=56,
            blinking=blinking,
        )


def draw_encouragement(surface):
    for cx, _ in (LEFT_EYE, RIGHT_EYE):
        points = arc_points(cx, 298, 52, 34, smile=False, count=31)
        draw_curve(surface, points, CYAN_DARK, 22)
        draw_curve(surface, points, CYAN, 14)
