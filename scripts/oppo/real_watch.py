"""Real OPPO Watch 5 render (Twinkle Purple, from the brief deck) -> black strap version with each UltraBurn UI
perspective-mapped onto its screen. Usage: real_watch.py <w_purple.png> <img_dir>"""
import sys, cv2, numpy as np
src = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)  # BGRA 2000x2000
H, W = src.shape[:2]
bgr, alpha = src[:, :, :3], src[:, :, 3]
hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)
v = hsv[:, :, 2] / 255
# 1) screen mask: flood-fill the non-dark area enclosed by the black bezel, starting at the screen centre
dark = ((v < 0.22) & (alpha > 0)).astype(np.uint8)
dark = cv2.dilate(dark, np.ones((5, 5), np.uint8))
ff = (1 - dark).astype(np.uint8) * 255
mask = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(ff, mask, (int(0.34 * W), int(0.46 * H)), 128)
screen = (ff == 128).astype(np.uint8)
screen = cv2.morphologyEx(screen, cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8))
cnt = max(cv2.findContours(screen, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0], key=cv2.contourArea)
hull = cv2.convexHull(cnt)
screen = np.zeros((H, W), np.uint8); cv2.drawContours(screen, [hull], -1, 1, -1)
pts = hull.reshape(-1, 2).astype(np.float32)
s, d = pts.sum(1), pts[:, 1] - pts[:, 0]
quad = np.array([pts[s.argmin()], pts[d.argmin()], pts[s.argmax()], pts[d.argmax()]], np.float32)  # TL TR BR BL
print("screen quad", quad.round(0).tolist(), "area", int(screen.sum()))
# 2) strap -> black: purple-ish, saturated pixels outside the screen and the silver case
purple = (hsv[:, :, 0] > 110) & (hsv[:, :, 0] < 160) & (hsv[:, :, 1] > 18) & (alpha > 0) & (screen == 0)
L = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
black = np.clip(0.03 + 0.30 * L ** 1.8, 0, 1)
soft = cv2.GaussianBlur(purple.astype(np.float32), (0, 0), 1.2)
out = bgr.astype(np.float32) / 255
for c in range(3): out[:, :, c] = out[:, :, c] * (1 - soft) + black * soft
base = (out * 255).astype(np.uint8)
# smooth the screen edge (anti-aliased)
sm = cv2.GaussianBlur(screen.astype(np.float32), (0, 0), 1.5)
def compose(ui_path, name):
    ui = cv2.imread(ui_path, cv2.IMREAD_UNCHANGED)
    if ui.shape[2] == 4:  # transparent corners -> black glass
        a = ui[:, :, 3:4].astype(np.float32) / 255; ui = (ui[:, :, :3] * a).astype(np.uint8)
    h, w = ui.shape[:2]
    # crop the UI's own rounded rim a little so it fills the glass
    m = int(0.03 * w); ui = ui[m:h - m, m:w - m]; h, w = ui.shape[:2]
    rr = np.zeros((h, w), np.uint8); r = int(0.14 * w)  # rounded-rect mask: anything outside the UI's corners is black glass
    cv2.rectangle(rr, (r, 0), (w - r, h), 1, -1); cv2.rectangle(rr, (0, r), (w, h - r), 1, -1)
    for cx, cy in [(r, r), (w - r, r), (r, h - r), (w - r, h - r)]: cv2.circle(rr, (cx, cy), r, 1, -1)
    ui = (ui * rr[:, :, None]).astype(np.uint8)
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), quad)
    warp = cv2.warpPerspective(ui, M, (W, H), flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0))
    o = base.astype(np.float32) * (1 - sm[:, :, None]) + warp.astype(np.float32) * sm[:, :, None]
    # a faint glass reflection
    yy = np.linspace(0, 1, H)[:, None]; xx = np.linspace(0, 1, W)[None, :]
    refl = np.clip(0.10 - np.abs((xx * 0.8 + yy) - 0.75) * 0.6, 0, 0.1)
    o = o + 255 * refl[:, :, None] * sm[:, :, None]
    cv2.imwrite(f"{sys.argv[2]}/rw_{name}.png", np.dstack([np.clip(o, 0, 255).astype(np.uint8), alpha]))
for n in ["fatmax", "below", "fat", "ai", "ub"]:
    compose(f"{sys.argv[2]}/scr_{n}.png", n)
# plain black-strap watch with its own (darkened) face
face = base.copy().astype(np.float32); face[screen == 1] *= 0.55
cv2.imwrite(f"{sys.argv[2]}/rw_plain.png", np.dstack([face.astype(np.uint8), alpha]))
print("ok")
