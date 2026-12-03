// Hand tracking in the browser: MediaPipe finds the 21 hand points on every camera
// frame. They drive the drawing over the camera and the letter recogniser
// (lib/recognise.js). The engine and hand model load once, from Google's CDN.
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
        console.warn('Hand tracker could not load.', err)
        return null
      })
  }
  return loading
}

let lastTime = -1
let lastRaw = null

/**
 * MediaPipe's 21 hand points for the video's current frame, as it reports them:
 * [x, y, z] with x and y as 0-1 fractions of the (unmirrored) camera image.
 * null when no hand is visible, undefined when the video isn't ready.
 * Each camera frame is read once, however many callers ask for it.
 */
export function trackRaw(tracker, video) {
  if (!tracker || !video || video.readyState < 2 || !video.videoWidth) return undefined
  if (video.currentTime !== lastTime) {
    lastTime = video.currentTime
    const hand = tracker.detectForVideo(video, performance.now()).landmarks?.[0]
    lastRaw = hand ? hand.map((p) => [p.x, p.y, p.z]) : null
  }
  return lastRaw
}

/**
 * The same points as on-screen fractions (the video is shown mirrored), for
 * drawing, or null when no hand is visible.
 */
export function trackFrame(tracker, video) {
  const raw = trackRaw(tracker, video)
  return raw ? raw.map(([x, y]) => [1 - x, y]) : raw
}
