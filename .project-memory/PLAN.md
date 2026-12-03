# Plan: guidance features (user picked 1,2,3,6)
Created 2026-12-03 · Updated 2026-12-03

## Steps
- [x] 1. Reference landmarks: run MediaPipe on `web/public/images/*.jpg`, save `web/src/lib/refLandmarks.json` (`tools/ref_landmarks.py`)
- [x] 2. Position + lighting tips: hand too small/too big/at edge from landmarks; frame brightness from capture; shown in camera readout
- [x] 3. Target shape: reference skeleton aligned to the user's palm (similarity fit, reflection allowed), faint dashed under the live skeleton; toggle, on by default in Practice, off in Quiz
- [x] 4. Finger tips: compare each finger's extension (and thumb position) with the reference; one specific tip, only after it repeats
- [x] 5. Left-handed mode: top-bar toggle saved as `gg-hand`; flips hand photos; capture not mirrored for left hand (so the model sees a right-hand-like image); skeleton x flipped to match display
- [x] 6. Verify in Chrome (fake frames), build, lint, DESIGN.md + memory

## Constraints and decisions
- Recognition thresholds unchanged; tips are advice only, never change scoring.
- Nothing drawn may hide the hand; overlays are thin lines.
