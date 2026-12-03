// Hand tracking in the browser, only for drawing the hand smoothly over the
// camera (about 30 times a second). Recognising the letter still happens on the
// server, unchanged. The engine and model load once, from Google's CDN.
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm'
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let loading = null

async function create(delegate) {
  // Loaded on first use, so the rest of the site doesn't wait for it.
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks(WASM)
  return HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: MODEL, delegate },
    runningMode: 'VIDEO',
    numHands: 1,
    minHandDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
}

/** Resolves to a HandLandmarker, or null if it can't load (the drawing then falls back to the server's points). */
export function loadHandTracker() {
  if (!loading) {
    loading = create('GPU')
      .catch(() => create('CPU'))
      .catch((err) => {
        console.warn('Hand tracker unavailable; using server points for the drawing.', err)
        return null
      })
  }
  return loading
}

let lastTime = -1
let lastResult = null

/**
 * The 21 hand points for the video's current frame, as on-screen fractions
 * (the video is shown mirrored), or null when no hand is visible.
 */
export function trackFrame(tracker, video) {
  if (!tracker || !video || video.readyState < 2 || !video.videoWidth) return undefined
  if (video.currentTime === lastTime) return lastResult
  lastTime = video.currentTime
  const res = tracker.detectForVideo(video, performance.now())
  const hand = res.landmarks?.[0]
  lastResult = hand ? hand.map((p) => [1 - p.x, p.y]) : null
  return lastResult
}
