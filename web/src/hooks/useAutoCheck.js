import { useCallback, useEffect, useRef, useState } from 'react'
import { prepareRecogniser, recognise } from '../lib/recognise'
import { getHand } from '../lib/hand'

// Continuous sign checking, ported unchanged in behaviour from the original script.js.
// Recognition now runs in the browser (lib/recognise.js); the timings below are unchanged.
const AUTO_INTERVAL_MS = 300 // pause between checks
const CORRECT_FRAMES_NEEDED = 2 // target letter seen this many frames in a row -> correct
const WRONG_FRAMES_NEEDED = 5 // same wrong letter held ~2.5 s -> one wrong attempt
// Model confidence is modest even on clean signs (reference L.jpg scores ~40%),
// so be lenient when the guess is the target and strict before calling it wrong.
const MIN_CONF_CORRECT = 0.25
const MIN_CONF_WRONG = 0.35
const WRONG_COOLDOWN_MS = 2500

const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null
if (canvas) {
  canvas.width = 640
  canvas.height = 480
}

const tiny = typeof document !== 'undefined' ? document.createElement('canvas') : null
if (tiny) {
  tiny.width = 32
  tiny.height = 24
}

// The recogniser was trained on mirrored right hands. A right hand is read
// mirrored (as on screen); a left hand unmirrored, which makes it look like a
// mirrored right hand to the model. (The frame itself is only captured in
// server mode.)
function captureFrame(video, mirror) {
  const ctx = canvas.getContext('2d')
  ctx.save()
  if (mirror) {
    ctx.scale(-1, 1)
    ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height)
  } else {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  }
  ctx.restore()
  return canvas.toDataURL('image/jpeg', 0.85)
}

// Average brightness of the picture, 0 (black) to 255 (white), from a tiny copy.
function brightness(video) {
  const t = tiny.getContext('2d', { willReadFrequently: true })
  t.drawImage(video, 0, 0, tiny.width, tiny.height)
  const d = t.getImageData(0, 0, tiny.width, tiny.height).data
  let sum = 0
  for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
  return sum / (d.length / 4)
}
const DARK_BELOW = 60

function topList(result) {
  return Array.isArray(result.top)
    ? result.top.slice(0, 3).map(([letter, p]) => ({ letter: String(letter).toUpperCase(), p: Number(p) || 0 }))
    : []
}

/**
 * status.kind: 'waiting' | 'loading' | 'nohand' | 'seeing' | 'correct' | 'wrong' | 'offline' | 'error' | 'paused'
 * onCorrect(status) / onWrong(status) fire once per detected outcome.
 * The loop stops after a correct sign; changing `target` or calling restart() starts it again.
 */
export function useAutoCheck({ videoRef, active, target, onCorrect, onWrong }) {
  const [status, setStatus] = useState({ kind: 'waiting' })
  const [paused, setPaused] = useState(false)
  const [run, setRun] = useState(0)
  const cb = useRef({ onCorrect, onWrong })
  cb.current = { onCorrect, onWrong }

  useEffect(() => {
    if (!active || !target) return undefined
    let alive = true
    let timer = null
    let lastPred = null
    let streak = 0
    let cooldownUntil = 0
    setStatus(paused ? { kind: 'paused' } : { kind: 'waiting' })
    if (paused) return undefined
    prepareRecogniser()

    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(tick, AUTO_INTERVAL_MS)
    }

    const tick = async () => {
      if (!alive) return
      const video = videoRef.current
      const ready = video && video.readyState >= 2 && video.videoWidth > 0
      if (!ready || document.hidden) return schedule()

      const mirror = getHand() !== 'left'
      const dark = brightness(video) < DARK_BELOW
      const result = await recognise(video, mirror, () => captureFrame(video, mirror))
      if (!alive) return

      if (!result.success) {
        lastPred = null
        streak = 0
        const kind = { loading: 'loading', network: 'offline', unavailable: 'offline' }[result.error] || 'error'
        setStatus({ kind })
        return schedule()
      }
      if (result.error === 'no_hand_detected' || !result.pred) {
        lastPred = null
        streak = 0
        setStatus({ kind: 'nohand', landmarks: null, dark })
        return schedule()
      }

      const pred = String(result.pred).toUpperCase()
      const conf = result.confidence ? Number(result.confidence) : 0
      const top = topList(result)
      // How likely the model thinks the hand is the target letter (0 when it isn't in the top 3).
      const targetP = pred === target ? conf : top.find((t) => t.letter === target)?.p || 0
      // Points come in the frame that was sent; turn them into on-screen positions.
      const landmarks = Array.isArray(result.landmarks)
        ? result.landmarks.map(([x, y]) => [mirror ? x : 1 - x, y])
        : null
      const seen = { pred, conf, top, targetP, landmarks, dark }
      const minConf = pred === target ? MIN_CONF_CORRECT : MIN_CONF_WRONG
      if (conf < minConf) {
        lastPred = null
        streak = 0
        setStatus({ kind: 'seeing', ...seen })
        return schedule()
      }

      if (pred === lastPred) streak++
      else {
        lastPred = pred
        streak = 1
      }

      if (pred === target && streak >= CORRECT_FRAMES_NEEDED) {
        alive = false
        const s = { kind: 'correct', ...seen }
        setStatus(s)
        cb.current.onCorrect?.(s)
        return undefined
      }
      if (pred !== target && streak >= WRONG_FRAMES_NEEDED && Date.now() >= cooldownUntil) {
        lastPred = null
        streak = 0
        cooldownUntil = Date.now() + WRONG_COOLDOWN_MS
        const s = { kind: 'wrong', ...seen }
        setStatus(s)
        cb.current.onWrong?.(s)
        return schedule()
      }
      setStatus({ kind: 'seeing', ...seen })
      return schedule()
    }

    schedule()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [active, target, paused, run, videoRef])

  const togglePause = useCallback(() => setPaused((p) => !p), [])
  const restart = useCallback(() => setRun((n) => n + 1), [])
  return { status, paused, togglePause, restart }
}
