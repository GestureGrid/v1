# Cuts each hand out of web/public/images/X.jpg into a transparent PNG.
# Usage: .venvScriptspython tools/cutout_hands.py web/public/images web/public/hands
# MediaPipe finds the hand, OpenCV GrabCut separates it, background-coloured pixels are removed.
import sys, os, cv2, numpy as np, mediapipe as mp
src, out = sys.argv[1], sys.argv[2]
THRESH = float(sys.argv[3]) if len(sys.argv) > 3 else 14
os.makedirs(out, exist_ok=True)
hands = mp.solutions.hands.Hands(static_image_mode=True, max_num_hands=1, min_detection_confidence=0.3)
report = []
for L in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
    img = cv2.imread(os.path.join(src, f"{L}.jpg"))
    h, w = img.shape[:2]
    res = hands.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    if res.multi_hand_landmarks:
        pts = np.array([[p.x * w, p.y * h] for p in res.multi_hand_landmarks[0].landmark])
        x0, y0 = pts.min(0); x1, y1 = pts.max(0)
        bw, bh = x1 - x0, y1 - y0
        pad = 0.28 * max(bw, bh)
        rx0 = int(max(1, x0 - pad)); ry0 = int(max(1, y0 - pad))
        rx1 = int(min(w - 2, x1 + pad)); ry1 = h - 2  # arm runs to the bottom edge
        found = True
    else:
        rx0, ry0, rx1, ry1 = 4, 4, w - 5, h - 2
        found = False
    mask = np.zeros((h, w), np.uint8)
    bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(img, mask, (rx0, ry0, rx1 - rx0, ry1 - ry0), bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    fg = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    # Pixels that match the photo's own background colour are background, even inside
    # the hand outline (gaps between fingers, halos). Background = median of the border.
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    border = np.concatenate([lab[:6].reshape(-1,3), lab[:, :6].reshape(-1,3), lab[:, -6:].reshape(-1,3)])
    bgc = np.median(border, axis=0)
    dist = np.linalg.norm(lab - bgc, axis=2)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    cyan = (hsv[:, :, 0] > 80) & (hsv[:, :, 0] < 110) & (hsv[:, :, 1] > 90)
    bgish = (dist < THRESH) | cyan
    fg[bgish] = 0
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # keep the largest blob, fill holes, smooth edge
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1:
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg = np.where(lab == big, 255, 0).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    n, lab2, stats, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1:
        big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        fg = np.where(lab2 == big, 255, 0).astype(np.uint8)
    fg = cv2.erode(fg, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    alpha = cv2.GaussianBlur(fg, (5, 5), 0)
    ys, xs = np.where(fg > 0)
    bx0, bx1, by0, by1 = xs.min(), xs.max(), ys.min(), ys.max()
    rgba = cv2.cvtColor(img, cv2.COLOR_BGR2BGRA); rgba[:, :, 3] = alpha
    crop = rgba[by0:by1 + 1, bx0:bx1 + 1]
    m = 8
    crop = cv2.copyMakeBorder(crop, m, 0, m, m, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    cv2.imwrite(os.path.join(out, f"{L}.png"), crop)
    report.append(f"{L}:{'lm' if found else 'NO-LM'}:{crop.shape[1]}x{crop.shape[0]}:fill{fg.mean()/255:.2f}")
print(" ".join(report))
