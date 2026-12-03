# Gesture Grid recognition server, for a Hugging Face Space (Docker SDK).
# The Space must contain this Dockerfile, README.md (from this folder), server.py,
# requirements.txt and asl_model_improved_continued.joblib, all at its top level.

# mediapipe 0.10.9 (the mp.solutions API) needs Python 3.11.
FROM python:3.11-slim

# OpenCV, pulled in by mediapipe, needs these system libraries on Linux.
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Spaces run containers as user 1000.
RUN useradd -m -u 1000 user
USER user
ENV PATH="/home/user/.local/bin:$PATH" \
    PYTHONUNBUFFERED=1
WORKDIR /home/user/app

COPY --chown=user requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt gunicorn==23.0.0

COPY --chown=user server.py asl_model_improved_continued.joblib ./

# One process (the model and MediaPipe load once) with a few threads; server.py
# already serialises MediaPipe calls with a lock.
EXPOSE 7860
CMD ["gunicorn", "--bind", "0.0.0.0:7860", "--workers", "1", "--threads", "4", "--timeout", "120", "server:app"]
