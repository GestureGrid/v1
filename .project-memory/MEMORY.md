# Project memory
Shared memory for this folder. Before editing anything in `.project-memory/`, read `.project-memory/RULES.md`.
Asked about the project's past? If the answer isn't below or in a topic file, search `.project-memory/history/` for the key words before saying it isn't recorded.

## Overview
Gesture Grid: ASL alphabet learning app. Flask backend `server.py` (POST /predict, :5000; MediaPipe landmarks + sklearn `asl_model_improved_continued.joblib`). Frontend `web/` = React + Vite + GSAP (screens in `web/src/screens/`, auto-check loop `web/src/hooks/useAutoCheck.js`). Product truth `PRODUCT.md`, visual system `DESIGN.md`.
Run: `cd web && npm run dev` -> http://127.0.0.1:5173/. Recognition runs in the browser (`web/src/lib/recognise.js`, model `web/public/model/forest.json` from `tools/export_forest.py`); server.py optional via VITE_RECOGNITION=server.

## Current work
- Goal: full redesign of the app (editorial/Swiss layout, GSAP motion); palette now teal + sand highlight + berry, green for correct, on warm white (user choice 2026-12-03, replaced ivory/terracotta/sage)
- Plan: `PLAN.md` (guidance features), all 6 steps done
- Done: React+Vite rewrite in `web/`; old `index.html`/`login.html`/`script.js`/`style.css` removed; README/HOW_TO_RUN updated; tested with fake camera (sign, picture, reveal, completion, practice, phone width)
- In progress: spoken letters + correct/wrong sounds + mute toggle (`web/src/lib/speech.js`, `sound.js`) done and browser-tested, not committed yet.
- Next: commit + push spoken letters; optional ideas: word mode, hold-to-confirm ring, 60-second challenge, weak-letter practice, progress page, badges; consider retraining/improving the model (19/26 reference photos correct)
- Blockers / open questions: reference photos are watermarked stock (G/J/A/B have printed marks); licensing for public use unknown
- Updated: 2026-12-04, Claude

## Rules & gotchas
- Needs Python 3.11 or older: mediapipe 0.10.9 `mp.solutions` API is missing on 3.13+.
- Restarting dev server: TaskStop leaves node on :5173; Stop-Process the PID from netstat first.
- Accounts: Supabase email+password (`web/src/lib/auth.jsx`, `supabase.js`), progress table `supabase/schema.sql` with RLS; guest mode = name in sessionStorage, progress in localStorage `gestureGridData` (accounts cache `gestureGridData:<uid>`); no `web/.env.local` => guest-only. Claude can't write .env files (permission deny rule).
- GSAP entrances: use `entrance()` (fromTo + clearProps); bare .from() froze half-faded under StrictMode.
- Hand images are cut-out PNGs (`web/public/hands/`, regenerate with `tools/cutout_hands.py`); /predict returns `landmarks` for the skeleton; reference points in `web/src/lib/refLandmarks.json` (`tools/ref_landmarks.py`).
- In-browser MediaPipe (`web/src/lib/handTracker.js`, loads from Google CDN, needs internet) drives both the drawing and recognition. Test on http://localhost:5173 (127.0.0.1 holds the user's real account).
- Model confidence is low (30-50% typical); keep auto-verify thresholds lenient.

## Topics
- `PLAN.md`: the redesign plan (finished).
- `history/`: what happened and why, one file per day; `history/SUMMARY.md` is one line per month. Search it, don't read it all (see RULES.md).
