# Reads each reference photo (web/public/images/X.jpg) and saves its 21 hand points
# to web/src/lib/refLandmarks.json, for the target-shape overlay and finger tips.
# Usage: .venv\Scripts\python tools/ref_landmarks.py
import json, cv2, mediapipe as mp
hands = mp.solutions.hands.Hands(static_image_mode=True, max_num_hands=1, min_detection_confidence=0.3)
out = {}
for L in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
    img = cv2.imread(f"web/public/images/{L}.jpg")
    h, w = img.shape[:2]
    res = hands.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    if not res.multi_hand_landmarks:
        print("no hand:", L); continue
    # Pixel units (x, y) so the shape keeps its true proportions.
    out[L] = [[round(p.x * w, 1), round(p.y * h, 1)] for p in res.multi_hand_landmarks[0].landmark]
json.dump(out, open("web/src/lib/refLandmarks.json", "w"), separators=(",", ":"))
print(len(out), "letters saved")
