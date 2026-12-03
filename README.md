# Gesture Grid: learn the ASL alphabet

A web app for learning the American Sign Language (ASL) alphabet. You sign a letter in front of your webcam, and a machine-learning model checks whether you got it right.

Hand landmarks are extracted with [MediaPipe](https://developers.google.com/mediapipe), turned into geometric features (relative joint positions, fingertip distances, finger angles), and classified into letters A–Z by a scikit-learn model.

## Features

- **Live sign recognition, in the browser**: MediaPipe finds your hand points and the trained random forest (exported to `web/public/model/forest.json`) reads the letter a few times a second, accepting the sign automatically once it matches. No button to press and no server needed. The Flask backend (`server.py`) does the same job server-side and can be switched on with `VITE_RECOGNITION=server`.
- **Two learning modes**:
  - *Random*: work through the whole alphabet in random order.
  - *Practice*: pick any letter from the alphabet strip and practise it, with a reference photo.
- **Signing and multiple-choice questions**, with hints and answer reveal.
- **XP, levels and streaks**, plus a record of which letters you have signed correctly.
- **Accounts (optional)**: email + password sign-in with [Supabase](https://supabase.com), so progress is saved online on any device. Guests can practise without an account; progress then stays in the browser and moves into an account if they create one later. Setup: see *User accounts* in `HOW_TO_RUN.txt`.
- **Quiz results**: a completion screen with your score, letter by letter.
- **Desktop demo** (`cam.py`): an OpenCV window that shows predictions live, no browser needed.

## Project structure

```
.
├── server.py                            # Flask backend: POST /predict (port 5000)
├── cam.py                               # Standalone OpenCV webcam demo
├── asl_model_improved_continued.joblib  # Trained classifier (letters A–Z)
├── web/                                 # Frontend: React + Vite + GSAP
│   ├── src/screens/                     # Sign in, Home, Random quiz, Practice, Completion
│   ├── src/hooks/useAutoCheck.js        # Continuous sign checking against /predict
│   ├── src/lib/progress.jsx             # XP, levels, streaks (localStorage)
│   └── public/images/                   # Reference photos A.jpg–Z.jpg
├── PRODUCT.md                           # Who the product is for and what it must do
├── final hand/                          # Placeholder for Arduino servo code (empty for now)
├── requirements.txt                     # Pinned Python dependencies
└── HOW_TO_RUN.txt                       # Detailed run and troubleshooting notes
```

## Requirements

- **Python 3.11** (or older). The code uses MediaPipe's `mp.solutions` API, which only exists in older MediaPipe releases (0.10.9 here), and those don't support Python 3.13+.
- A webcam.
- **Node.js 20+** for the website.
- A modern browser (Chrome, Firefox, or Edge).

## Setup

Clone the repo and create a virtual environment with Python 3.11.

**Linux / macOS** (with [uv](https://docs.astral.sh/uv/), which downloads Python 3.11 for you):

```bash
uv venv --python 3.11 .venv
uv pip install --python .venv/bin/python -r requirements.txt
```

**Windows** (with Python 3.11 from python.org):

```bat
py -3.11 -m venv .venv
.venv\Scripts\pip install -r requirements.txt
```

Then install the website's packages:

```bash
cd web
npm install
```

## Running

1. **Start the website**:

   ```bash
   cd web
   npm run dev
   ```

2. Open **http://127.0.0.1:5173/**, sign in or choose *Try without an account*, and allow camera access. Recognition runs in the browser; the first load fetches MediaPipe and the model (internet needed).

**Optional, server-side recognition:** start `server.py` (`.venv/bin/python server.py`, Windows `.venv\Scripts\python server.py`) and set `VITE_RECOGNITION=server` in `web/.env.local`. The dev server forwards `/predict` to port 5000 (see `web/vite.config.js`).

**After retraining the model:** run `tools/export_forest.py` to refresh `web/public/model/forest.json`.

For user accounts, create `web/.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and run `supabase/schema.sql` in your Supabase project (full steps in `HOW_TO_RUN.txt`). Without it the app runs in guest mode.

### Desktop demo (optional)

```bash
.venv/bin/python cam.py
```

Press `q` to quit.

## Deploying

The app is a static site, so it deploys free on Vercel: root directory `web`, with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set. Step by step: *DEPLOYING* in `HOW_TO_RUN.txt`.

## API

`POST /predict`

Request:

```json
{ "image": "data:image/jpeg;base64,..." }
```

Response:

```json
{
  "success": true,
  "pred": "A",
  "confidence": 0.93,
  "top": [["A", 0.93], ["S", 0.04], ["E", 0.01]]
}
```

If no hand is found in the frame, the response has `"error": "no_hand_detected"` and an empty `pred`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `module 'mediapipe' has no attribute 'solutions'` | You're using the system Python. Run with `.venv/bin/python`. |
| `InconsistentVersionWarning ... StandardScaler` | The model was saved with scikit-learn 1.7.2. Reinstall from `requirements.txt`. |
| `Address already in use` | Another copy is running on port 5000 or 5173. Stop it first. |
| Camera panel says the sign checker couldn't load | Check the internet connection and reload (MediaPipe loads from Google's CDN). In server mode, make sure `server.py` is running on port 5000. |
| Camera won't open in `cam.py` | Close any browser tab that is already using the webcam. |

More detail is in [HOW_TO_RUN.txt](HOW_TO_RUN.txt).

## Tech stack

- **Backend**: Python, Flask, Flask-CORS
- **Vision / ML**: MediaPipe Hands, OpenCV, NumPy, scikit-learn, joblib
- **Frontend**: React, Vite, React Router, GSAP, Geist typeface
