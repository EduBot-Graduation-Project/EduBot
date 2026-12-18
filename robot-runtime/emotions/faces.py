import pygame
from emotions.shapes import (
    CYAN,
    arc_points,
    draw_cheeks,
    draw_curve,
    draw_eye_gloss,
    draw_eyebrow,
    draw_happy_open_mouth,
    draw_round_open_mouth,
    draw_smile,
)


# Friendly open eyes and small smile
def draw_neutral(surface):
    for center in ((390, 286), (634, 286)):
        draw_eyebrow(surface, (center[0], 211), 30, 9, color=(58, 135, 188), thickness=7)
        draw_eye_gloss(surface, center, radius=36)
    draw_smile(surface, (512, 369), half_width=40, height=20, thickness=13)


# Eyes looking to the side with raised brow
def draw_curiosity(surface):
    draw_eye_gloss(surface, (390, 288), radius=39, pupil_offset=(17, -2))
    draw_eye_gloss(surface, (634, 288), radius=39, pupil_offset=(17, -2))
    draw_curve(surface, [(354, 218), (368, 203), (390, 197), (411, 203), (425, 216)], CYAN, 10)
    draw_curve(surface, [(601, 203), (620, 210), (641, 212), (659, 204)], CYAN, 10)
    pygame.draw.line(surface, CYAN, (493, 390), (531, 390), 11)
    pygame.draw.circle(surface, CYAN, (493, 390), 5)
    pygame.draw.circle(surface, CYAN, (531, 390), 5)


# Wide eyes and O-shaped mouth
def draw_surprise(surface):
    for center in ((390, 286), (634, 286)):
        draw_eyebrow(surface, (center[0], 203), 37, 17, color=CYAN, thickness=10)
        draw_eye_gloss(surface, center, radius=43, add_lower_glint=True)
    draw_round_open_mouth(surface, (512, 390), radius_x=29, radius_y=35)


# Happy curved eyes, pink cheeks, and wide smile
def draw_encouragement(surface):
    for cx in (390, 634):
        draw_eyebrow(surface, (cx, 220), 28, 8, color=(58, 135, 188), thickness=7)
        eye_points = arc_points(cx, 286, 38, 25, smile=False, count=31)
        draw_curve(surface, eye_points, CYAN, 13)
    draw_cheeks(surface)
    draw_happy_open_mouth(surface, (512, 366))
