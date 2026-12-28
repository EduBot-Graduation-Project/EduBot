import math
import pygame
from emotions.shapes import CYAN, CYAN_DARK, SCREEN, WHITE

LEFT_EYE = (375, 240)
RIGHT_EYE = (649, 240)
MOUTH_CENTER_X = 512
MOUTH_CENTER_Y = 425


def draw_glow_rect(surface, rect, radius):
    pygame.draw.rect(surface, CYAN_DARK, rect.inflate(14, 14), border_radius=radius + 6)
    pygame.draw.rect(surface, CYAN, rect, border_radius=radius)


def draw_eye(surface, center, width, height, radius, blinking=False, gaze=(0, 0), show_highlight=True):
    cx, cy = center
    if blinking:
        rect = pygame.Rect(0, 0, width, 12)
        rect.center = (cx, cy)
        draw_glow_rect(surface, rect, 6)
        return

    rect = pygame.Rect(0, 0, width, height)
    rect.center = (cx, cy)
    draw_glow_rect(surface, rect, radius)

    if show_highlight:
        hx = int(cx + gaze[0] * 0.35 - width * 0.18)
        hy = int(cy + gaze[1] * 0.35 - height * 0.2)
        pygame.draw.circle(surface, WHITE, (hx, hy), max(6, int(min(width, height) * 0.11)))


def draw_eyebrow(surface, center, width, angle_deg, thickness=9):
    cx, cy = center
    rad = math.radians(angle_deg)
    dx = (width / 2) * math.cos(rad)
    dy = (width / 2) * math.sin(rad)
    p1 = (cx - dx, cy - dy)
    p2 = (cx + dx, cy + dy)
    pygame.draw.line(surface, CYAN_DARK, p1, p2, thickness + 6)
    pygame.draw.line(surface, CYAN, p1, p2, thickness)

def draw_mouth(surface, cx, cy, mode):
    half_w = 56
    points = []

    if mode == "Surprise":
        rect = pygame.Rect(0, 0, 34, 42)
        rect.center = (cx, cy)
        pygame.draw.ellipse(surface, CYAN_DARK, rect.inflate(10, 10))
        pygame.draw.ellipse(surface, CYAN, rect)
        return

    if mode == "Neutral":
        curve_amp = 7
        for x_off in range(-44, 45, 4):
            norm = x_off / 44
            y_off = (1 - norm ** 2) * curve_amp
            points.append((cx + x_off, cy + y_off - 2))
    elif mode == "Curiosity":
        curve_amp = 10
        for x_off in range(-34, 35, 4):
            norm = x_off / 34
            y_off = (1 - norm ** 2) * curve_amp
            points.append((cx + x_off, cy + y_off))
    elif mode == "Encouragement":
        for x_off in range(-half_w, half_w + 1, 4):
            norm = x_off / half_w
            y_off = (1 - norm ** 2) * 22
            points.append((cx + x_off, cy + y_off - 4))

    if len(points) > 1:
        pygame.draw.lines(surface, CYAN_DARK, False, points, 14)
        pygame.draw.lines(surface, CYAN, False, points, 7)

def draw_neutral(surface, blinking=False, gaze=(0, 0), float_y=0):
    gx, gy = gaze
    lx, ly = LEFT_EYE[0] + gx, LEFT_EYE[1] + gy + float_y
    rx, ry = RIGHT_EYE[0] + gx, RIGHT_EYE[1] + gy + float_y
    draw_eye(surface, (lx, ly), 116, 134, 38, blinking, gaze)
    draw_eye(surface, (rx, ry), 116, 134, 38, blinking, gaze)
    draw_mouth(surface, MOUTH_CENTER_X, MOUTH_CENTER_Y + float_y * 0.35, "Neutral")


def draw_curiosity(surface, blinking=False, gaze=(0, 0), float_y=0, t=0.0, font=None):
    gx, gy = gaze
    lx, ly = LEFT_EYE[0] + gx, LEFT_EYE[1] + gy + float_y
    rx, ry = RIGHT_EYE[0] + gx, RIGHT_EYE[1] + gy + float_y
    draw_eye(surface, (lx + 10, ly + 12), 106, 90, 30, blinking, gaze)
    draw_eye(surface, (rx, ry - 10), 120, 146, 40, blinking, gaze)
    draw_eyebrow(surface, (rx, ry - 102), 82, -16)
    if font is not None:
        q_y = int(165 + math.sin(t * 4.0) * 6)
        surface.blit(font.render("?", True, CYAN), (rx + 94, q_y))
    draw_mouth(surface, MOUTH_CENTER_X, MOUTH_CENTER_Y + float_y * 0.35, "Curiosity")


def draw_surprise(surface, blinking=False, gaze=(0, 0), float_y=0):
    gx, gy = gaze
    lx, ly = LEFT_EYE[0] + gx * 0.4, LEFT_EYE[1] + gy * 0.4 + float_y
    rx, ry = RIGHT_EYE[0] + gx * 0.4, RIGHT_EYE[1] + gy * 0.4 + float_y

    draw_eye(surface, (lx, ly - 8), 126, 152, 54, False, (0, 0), show_highlight=True)
    draw_eye(surface, (rx, ry - 8), 126, 152, 54, False, (0, 0), show_highlight=True)

    for cx, cy in ((lx, ly - 108), (rx, ry - 108)):
        pts = []
        for i in range(21):
            t = i / 20
            x = cx + (t * 2 - 1) * 44
            y = cy - math.sin(math.pi * t) * 16
            pts.append((x, y))
        pygame.draw.lines(surface, CYAN_DARK, False, pts, 14)
        pygame.draw.lines(surface, CYAN, False, pts, 8)

    draw_mouth(surface, MOUTH_CENTER_X, MOUTH_CENTER_Y + float_y * 0.35, "Surprise")


def draw_encouragement(surface, blinking=False, gaze=(0, 0), float_y=0):
    gx, gy = gaze
    lx, ly = LEFT_EYE[0] + gx, LEFT_EYE[1] + gy + float_y
    rx, ry = RIGHT_EYE[0] + gx, RIGHT_EYE[1] + gy + float_y
    if blinking:
        draw_eye(surface, (lx, ly), 116, 12, 6, True, show_highlight=False)
        draw_eye(surface, (rx, ry), 116, 12, 6, True, show_highlight=False)
    else:
        draw_eye(surface, (lx, ly), 122, 114, 50, False, show_highlight=False)
        draw_eye(surface, (rx, ry), 122, 114, 50, False, show_highlight=False)
        for cx, cy in ((lx, ly), (rx, ry)):
            mask = pygame.Rect(0, 0, 136, 82)
            mask.center = (cx, cy + 56)
            pygame.draw.rect(surface, SCREEN, mask, border_radius=38)
    draw_mouth(surface, MOUTH_CENTER_X, MOUTH_CENTER_Y + float_y * 0.35, "Encouragement")