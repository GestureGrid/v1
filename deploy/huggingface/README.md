---
title: Gesture Grid recognition
emoji: ✋
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# Gesture Grid recognition server

The backend for Gesture Grid, an ASL alphabet learning site. It receives a webcam
frame and returns the letter it reads, with the 21 hand points.

- `GET /` reports that the server is up.
- `POST /predict` with `{"image": "data:image/jpeg;base64,..."}` returns
  `{"success": true, "pred": "A", "confidence": 0.42, "top": [...], "landmarks": [...]}`.
