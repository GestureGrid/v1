# Plan: full redesign of Gesture Grid as a React + Vite app with GSAP motion
Created 2026-12-03 · Updated 2026-12-03 (all steps done; awaiting user review)

## Steps
- [x] 1. Audit old frontend (`index.html`, `login.html`, `script.js`) and backend; write `PRODUCT.md`
- [x] 2. Scaffold `web/` (Vite + React + react-router + gsap + @gsap/react); proxy `/predict` to Flask :5000
- [x] 3. Port logic: progress store (localStorage `gestureGridData`), camera hook, auto-check hook, hints
- [x] 4. Screens: Login, Dashboard, Random Quiz (sign + picture), Practice, Completion
- [x] 5. Motion: login entrance, dashboard counters, correct-sign signature moment, level-up burst, completion timeline, reduced motion
- [x] 6. Responsive pass: checked at 1280 wide and 390 wide (phone); 768–1024 tablet widths not yet viewed
- [x] 7. Functional validation with fake camera feed; console errors; remove old frontend files; update README/HOW_TO_RUN

## Constraints and decisions
- Palette was ivory/terracotta/sage per brief; user later switched to teal + mustard + berry and editorial/Swiss feel; user chose React + Vite; CDN fonts OK.
- Recognition logic and thresholds from `script.js` auto-check must be preserved.
- No fake stats: per-letter "signed" counts are new real data recorded from now on.
