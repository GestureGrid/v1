# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite frontend (chosen by the user on 2026-12-03, replacing the original plain HTML/JS pages), with GSAP for motion. The Python Flask backend (`server.py`, `POST /predict` on port 5000) stays as is. Loading fonts and libraries from the internet is acceptable; offline use is not required.

## Users

Three audiences, all confirmed:
- Hearing beginners with no ASL background (teens and adults) practising alone at a laptop with a webcam.
- Younger school learners, at home or in class.
- Examiners and reviewers watching a live demo of the project, so it must read clearly and impress at a glance.

The job in every case is learning to recognise and produce the 26 ASL fingerspelled letters.

## Product Purpose

Gesture Grid teaches the ASL fingerspelling alphabet (A–Z) by checking the learner's own hand sign through the webcam in real time. Success means a learner can produce each letter so the recogniser accepts it, and can recognise a letter from a picture.

## Positioning

The learner gets feedback on their own hand, live: MediaPipe hand landmarks feed a trained classifier that names the letter being signed, with no button press needed. Reference pictures alone cannot do that.

## Capabilities and Constraints

- Letters only (A–Z). No words, numbers or phrases yet.
- Sign-in is cosmetic: any non-empty username and password is accepted; the name is kept for the session. There are no accounts.
- Random Quiz: all 26 letters in random order; about 80% are "sign this letter" questions checked by webcam, about 20% show a sign picture with four letter choices.
- Practice Mode: pick any letter, optional reference picture, signed via webcam.
- Webcam check runs continuously; correct after a stable match, a wrong attempt after a stable wrong letter. Hints (3 per letter), attempt count, answer reveal after 4 wrong attempts in Random Quiz.
- XP (10 per correct picture answer, 15 per correct sign, 50 for finishing a quiz), level = floor(XP/100)+1, streak, best streak, session score. Saved in browser localStorage.
- The model's confidence is often modest (30–50%) even on correct signs; the UI must not present it as a precise grade.
- No per-letter mastery history is stored today; do not show mastery data unless it is actually recorded.

## Brand Commitments

Name: Gesture Grid (the README's older name "SignMaster" is retired).

## Evidence on Hand

- Reference photos for every letter: `images/A.jpg`–`images/Z.jpg`, plus `images/logo.png`.
- No testimonials, user counts, or learning outcomes exist; do not fabricate any.

## Product Principles

1. The learner's own hand is the lesson: the camera view is the centre of every signing task.
2. Always make the next action obvious, even to a child or a first-time demo viewer.
3. Feedback is honest and kind: say what the recogniser saw, never punish.
4. Show only real progress data.

## Accessibility & Inclusion

Younger learners and first-time users: plain language, large targets, keyboard use, answer states never shown by colour alone, reduced-motion respected.
