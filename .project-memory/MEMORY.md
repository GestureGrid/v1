# Project memory
Shared memory for this folder. Before editing anything in `.project-memory/`, read `.project-memory/RULES.md`.
Asked about the project's past? If the answer isn't below or in a topic file, search `.project-memory/history/` for the key words before saying it isn't recorded.

## Overview
Gesture Grid: ASL alphabet learning app. Flask backend `server.py` (POST /predict, :5000; MediaPipe landmarks + sklearn `asl_model_improved_continued.joblib`). Frontend `web/` = React + Vite + GSAP (screens in `web/src/screens/`, auto-check loop `web/src/hooks/useAutoCheck.js`). Product truth `PRODUCT.md`, visual system `DESIGN.md`.
Run: `.venv\Scripts\python server.py` + `cd web && npm run dev` -> http://127.0.0.1:5173/ (Vite proxies /predict).

## Current work
- Goal: full redesign of the app (editorial/Swiss layout, GSAP motion); palette now teal + sand highlight + berry, green for correct, on warm white (user choice 2026-12-03, replaced ivory/terracotta/sage)
- Plan: `PLAN.md` (guidance features), all 6 steps done
- Done: React+Vite rewrite in `web/`; old `index.html`/`login.html`/`script.js`/`style.css` removed; README/HOW_TO_RUN updated; tested with fake camera (sign, picture, reveal, completion, practice, phone width)
- In progress: nothing; all uncommitted. Guidance done: tips, cyan target shape (Practice on, Quiz off), finger tips, left-handed mode; camera drawing tracked in-browser every frame (MediaPipe from CDN)
- Next: 0. Commit + push to origin master (message drafted, awaiting user) 1. User tries with real webcam (lighting threshold 60/255 untested on real dark scene) 2. Commit when asked 3. Remaining ideas: weak-letter practice, word mode, progress page, badges, 60s challenge, sounds, tablet check
- Blockers / open questions: reference photos are watermarked stock (G/J/A/B have printed marks); licensing for public use unknown
- Updated: 2026-12-03, Claude

## Rules & gotchas
- Needs Python 3.11 or older: mediapipe 0.10.9 `mp.solutions` API is missing on 3.13+.
- Login is cosmetic: any non-empty username/password works.
- GSAP entrances: use `entrance()` (fromTo + clearProps); bare .from() froze half-faded under StrictMode.
- Hand images are cut-out PNGs (`web/public/hands/`, regenerate with `tools/cutout_hands.py`); /predict returns `landmarks` for the skeleton; reference points in `web/src/lib/refLandmarks.json` (`tools/ref_landmarks.py`).
- Camera hand drawing uses in-browser MediaPipe (`web/src/lib/handTracker.js`, loads model from Google CDN, needs internet); letter checking stays on the server.
- Model confidence is low (30-50% typical); keep auto-verify thresholds lenient.

## Topics
- `PLAN.md`: the redesign plan (finished).
- `history/`: what happened and why, one file per day; `history/SUMMARY.md` is one line per month. Search it, don't read it all (see RULES.md).
