import { loadHandTracker, trackRaw } from './handTracker'
import { loadForest, predictLetter } from './localRecognizer'
import { sendForPrediction } from './recognizer'

// Reads the sign in one camera frame. By default everything runs in the browser:
// MediaPipe finds the hand points, then the trained random forest (exported from
// the server's model) picks the letter. Setting VITE_RECOGNITION=server sends
// frames to server.py instead, as the app originally did.
const USE_SERVER = import.meta.env.VITE_RECOGNITION === 'server'

let parts = null // { tracker, model } once both have loaded
let loading = null

/** Starts loading the hand tracker and model; safe to call repeatedly. */
export function prepareRecogniser() {
  if (USE_SERVER) return Promise.resolve(true)
  if (!loading) {
    loading = Promise.all([loadHandTracker(), loadForest()]).then(([tracker, model]) => {
      parts = tracker && model ? { tracker, model } : false
      return Boolean(parts)
    })
  }
  return loading
}

/**
 * Same result shape as the server's POST /predict:
 *   { success, pred, confidence, top: [[letter, p]...], landmarks: [[x, y]...] }
 * or { success: false, error: 'loading' | 'unavailable' | ... }.
 * `mirror` is true for a right hand: the model was trained on mirrored right
 * hands, so points are flipped exactly as the server's mirrored frame would be.
 * `captureFrame` is only used in server mode.
 */
export async function recognise(video, mirror, captureFrame) {
  if (USE_SERVER) return sendForPrediction(captureFrame())

  prepareRecogniser()
  if (parts === null) return { success: false, error: 'loading' }
  if (parts === false) return { success: false, error: 'unavailable' }

  const raw = trackRaw(parts.tracker, video)
  if (!raw) return { success: true, error: 'no_hand_detected', pred: '', confidence: null, top: [] }

  const pts = raw.map(([x, y, z]) => [mirror ? 1 - x : x, y, z])
  const r = predictLetter(parts.model, pts)
  return {
    success: true,
    pred: r.pred,
    confidence: r.conf,
    top: r.top,
    landmarks: pts.map(([x, y]) => [x, y]),
  }
}
