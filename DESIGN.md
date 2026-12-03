# Design

Gesture Grid's visual system, as built in `web/src/index.css`. Editorial and Swiss in spirit: structure comes from rules, alignment and type scale, not from boxes, shadows or gradients.

## Colour

Retro-textbook palette: warm white page, teal structure, sand for a match, berry for action.

| Token | Hex | Job |
|---|---|---|
| `--ground` | `#FAF7F0` | Warm white page ground |
| `--ground-2` | `#F2EDE2` | Hover fill, photo plates |
| `--stone` | `#E8E1D2` | Empty progress tracks and ticks |
| `--rule` | `#DCD5C6` | 1px structural rules and grid lines |
| `--ink` | `#1E1E1E` | Text, 2px section rules |
| `--muted` | `#5C5A55` | Secondary text |
| `--teal` | `#0B5563` | Top bar, selected letter, current tick, level-up toast, focus ring |
| `--teal-deep` | `#08404A` | Camera frame |
| `--teal-tint` | `#D7EBEE` | Sign-in panel |
| `--berry` | `#C2185B` | Primary action, missed state, XP bar, step numbers |
| `--berry-ink` | `#A0124A` | Error and "not quite" text |
| `--match` | `#D9C3A0` | Sand highlight: steps band, level number, XP bar, nav underline, locked crop marks, match band |
| `--match-tint` | `#F3EBDD` | Pale sand fill on signed letters |
| `--good` | `#1F9D5C` | Correct answer: letter fill, result ticks, answer glow |

Colour is blocked in whole bands, not sprinkled: the home welcome is a full-width teal band (sand level number and XP bar), "How a lesson works" is a sand band, the sign-in art side is teal with the hands on warm-white tiles, and a finished quiz opens on a berry band with the score in sand. Signed letters are filled pale sand (`--match-tint` `#F3EBDD`) in the alphabet grid and practice strip. Full-width bands use the `.bleed` class (box-shadow plus clip-path, so the page grid stays intact).

Berry means "act" or "missed"; sand means "matched"; teal is structure. Sand is never used for text on the light ground (too low contrast); success text is ink or teal. Every state also has text or an icon, never colour alone.

The hand drawing follows the hand every video frame using MediaPipe in the browser (drawing only; the server still judges the letter), falling back to the server's points a few times a second.

## Left-handed mode

A "Right hand / Left hand" pill in the top bar (saved as `gg-hand`, set pre-paint as `html[data-hand]`). Left mirrors every hand image with the CSS `scale` property, and the camera frame is sent unmirrored so the recogniser sees a right-hand-like image.

## Dark mode

`:root[data-theme='dark']` swaps the tokens onto a deep blue-charcoal ground (`#11191B`). The theme follows the system until the user picks one with the sun/moon button in the top bar (saved as `gg-theme`); `index.html` sets it before first paint. The sand band keeps dark text in both themes.

## Type

One family: **Geist** (400–800), with tabular numerals for every statistic.

- Target letter: 800, `clamp(9rem, 20vw, 18rem)`, line-height 0.82, tracking -0.06em
- Page titles: 700, `clamp(2.6rem, 5.6vw, 4.75rem)`, tracking -0.04em
- Section heads: 700, 1.75–2.25rem
- Body: 1.0625rem / 1.55; labels in sentence case, never all caps

## Layout

- Page width `min(1320px, 100% - 2 × gutter)`, gutter `clamp(1.25rem, 4vw, 3rem)`, left aligned.
- Signing screens use a 5/7 grid: prompt and tools on the left, camera on the right. Above 900px wide they fit one laptop screen without scrolling: camera height follows `100dvh`, the letter is sized by `vh`, and the practice strip is one row of 26 above 1100px. Below 900px the order is letter, camera, tools.
- Letter collections (alphabet, practice strip, results) are ruled grids with shared 1px lines, no radius.
- Statistics sit in a ledger: a 2px ink rule on top, 1px rules between rows.
- Radius: 4px on controls only; 2px on the camera frame; 0 elsewhere.
- Reference hands are transparent PNG cut-outs in `web/public/hands/` (made from `web/public/images/` by `tools/cutout_hands.py`), so they sit on any colour, light or dark. No blend modes.

## Components

- Buttons: primary (berry fill), ghost (1px ink outline, fills teal on hover), quiet (text with icon), link-button (underlined text).
- Camera stage: deep-teal frame, a live hand skeleton drawn on a canvas over the video (white while reading, green on a match, red on a wrong reading), a "Close to X" meter in the readout bar, a soft translucent cyan target hand with a ring at each fingertip (fitted to the live palm; the live hand then shows only its five fingertip dots, green once inside their rings; toggled by a "Shape guide" pill at the top of the frame; on in Practice, off in Quiz), one tip at a time in the readout (light, then framing, then fingers; tips in teal), four corner crop marks, readout bar with a square status dot and the pause control.
- Icons: one hand-drawn set in `components/icons.jsx`, 20px box, 1.75px stroke.

## Motion

GSAP, one easing family (`expo.out`, no bounce except the crop-mark lock).

- Signature: crop marks close in when a hand is read and lock on a match; the target letter fills green from the bottom; a wrong reading flashes it red.
- Letters and titles rise through a mask; entrances use `entrance()` in `motion/gsap.js` (explicit end state, inline styles cleared afterwards).
- Answer glow: a faint wash from the window edges: soft green (`#20B26B` at 62%) on a correct answer, soft red (`#E23B3B` at 52%) on a wrong one, no hard line (`components/edgeGlow.js`); edges only, never over the camera centre. Reduced motion gets a steady tint that fades.
- Page change: moving between sections sweeps a sand panel and a deep-teal panel across the window (`RouteCurtain.jsx`, 0.55 s); letter changes in Practice don't trigger it.
- The user's name is fingerspelled with hand cut-outs under the home greeting.
- Counters count to new values; confetti only for a new level and a finished quiz.
- `prefers-reduced-motion`: movement is dropped, state changes remain.
- The webcam video is never animated or covered while checking.
