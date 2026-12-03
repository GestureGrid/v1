# Plan: visual upgrades (user picked ideas 1,2,3,6,8,10)
Created 2026-12-03 · Updated 2026-12-03

## Steps
- [x] 1. Hand skeleton: server returns 21 landmarks; canvas overlay on camera, smoothed, green on match (`server.py`, `CameraStage.jsx`)
- [x] 2. Uniform reference photos: cut hands out (MediaPipe box + OpenCV GrabCut, no downloads) to transparent PNGs in `web/public/hands/`; drop multiply blends and hideLabel where PNGs replace photos
- [x] 3. Confidence meter under camera: target-letter probability from `top`
- [x] 4. Home: user's name fingerspelled with hand PNGs in the teal band
- [x] 5. Page transitions: curtain wipe on route change (never animates the video itself)
- [x] 6. Dark mode: dark token set, system default + toggle in top bar, saved in localStorage
- [x] 7. Verify in browser at 1280x637 + phone; build; update DESIGN.md

## Constraints and decisions
- Never animate or block the webcam feed or recognition; thresholds unchanged.
- No model/tool downloads without asking (GrabCut uses installed OpenCV).
- Original photos stay in `web/public/images/` as fallback.
