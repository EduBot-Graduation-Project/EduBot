import pygame
import math

# Face colors
SCREEN = (0, 0, 0)
CYAN = (37, 224, 239)
CYAN_DARK = (12, 151, 188)
PINK_BLUSH = (255, 111, 169)
WHITE = (255, 255, 255)


# Draw a curve with rounded ends
def draw_curve(surface, points, color, width=10):
    if len(points) < 2:
        return
    pygame.draw.lines(surface, color, False, points, width)
    radius = max(1, width // 2)
    pygame.draw.circle(surface, color, points[0], radius)
    pygame.draw.circle(surface, color, points[-1], radius)


# Calculate points for an arc (smile=True curves down)
def arc_points(cx, cy, half_width, height, smile=True, count=33):
    points = []
    for i in range(count):
        t = i / (count - 1)
        x = (2.0 * t - 1.0) * half_width
        curve = math.sin(math.pi * t) * height
        y = cy + curve if smile else cy - curve
        points.append((round(cx + x), round(y)))
    return points


# Draw layered circles for a glossy eye
def draw_eye_gloss(surface, center, radius=34, pupil_offset=(0, 0), add_lower_glint=False):
    cx, cy = center
    pupil_center = (cx + pupil_offset[0], cy + pupil_offset[1])

    pygame.draw.circle(surface, CYAN_DARK, center, radius + 2)
    pygame.draw.circle(surface, CYAN, center, radius)

    pupil_radius = max(15, round(radius * 0.62))
    pygame.draw.circle(surface, (3, 20, 48), pupil_center, pupil_radius)
    pygame.draw.circle(
        surface,
        (8, 39, 76),
        (pupil_center[0] + 3, pupil_center[1] + 4),
        max(10, round(pupil_radius * 0.72)),
    )

    pygame.draw.circle(
        surface,
        WHITE,
        (pupil_center[0] - round(radius * 0.26), pupil_center[1] - round(radius * 0.30)),
        max(5, round(radius * 0.22)),
    )
    pygame.draw.circle(
        surface,
        (181, 248, 255),
        (pupil_center[0] + round(radius * 0.25), pupil_center[1] + round(radius * 0.25)),
        max(2, round(radius * 0.08)),
    )
    if add_lower_glint:
        pygame.draw.circle(
            surface,
            (224, 253, 255),
            (pupil_center[0] - 2, pupil_center[1] + round(radius * 0.42)),
            max(2, round(radius * 0.07)),
        )


# Draw an eyebrow using an arc
def draw_eyebrow(surface, center, half_width, height, color=CYAN, thickness=10, smile_arc=False):
    points = arc_points(center[0], center[1], half_width, height, smile=smile_arc, count=25)
    draw_curve(surface, points, color, thickness)


# Draw a simple curved smile
def draw_smile(surface, center, half_width=43, height=25, thickness=13):
    points = arc_points(center[0], center[1], half_width, height, smile=True)
    draw_curve(surface, points, CYAN, thickness)


# Draw an O-shaped mouth (Surprise)
def draw_round_open_mouth(surface, center, radius_x=30, radius_y=36):
    rect = pygame.Rect(0, 0, radius_x * 2, radius_y * 2)
    rect.center = center
    pygame.draw.ellipse(surface, CYAN_DARK, rect.inflate(5, 5))
    pygame.draw.ellipse(surface, CYAN, rect)


# Draw pink cheeks (Encouragement)
def draw_cheeks(surface):
    left = pygame.Rect(0, 0, 48, 25)
    left.center = (322, 354)
    right = pygame.Rect(0, 0, 48, 25)
    right.center = (702, 354)
    pygame.draw.ellipse(surface, PINK_BLUSH, left)
    pygame.draw.ellipse(surface, PINK_BLUSH, right)


# Draw a wide open happy mouth (Encouragement)
def draw_happy_open_mouth(surface, center):
    cx, cy = center
    points = [
        (cx - 55, cy - 12),
        (cx - 36, cy - 4),
        (cx, cy + 2),
        (cx + 36, cy - 4),
        (cx + 55, cy - 12),
        (cx + 48, cy + 22),
        (cx + 28, cy + 43),
        (cx, cy + 50),
        (cx - 28, cy + 43),
        (cx - 48, cy + 22),
    ]
    pygame.draw.polygon(surface, CYAN_DARK, [(x, y + 3) for x, y in points])
    pygame.draw.polygon(surface, CYAN, points)
