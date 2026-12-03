import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../motion/gsap'
import { fitReference } from '../lib/handShape'
import { loadHandTracker, trackFrame } from '../lib/handTracker'

// MediaPipe's 21 hand points, joined finger by finger.
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
]
const TIPS = new Set([4, 8, 12, 16, 20])

const COLOURS = {
  idle: '255, 255, 255',
  good: '46, 204, 113',
  bad: '235, 87, 87',
}

/**
 * Draws the hand the recogniser read, over the camera view. A drawing on top of
 * the video, it never touches the video element or the frames sent for checking.
 * Points arrive a few times a second; between readings they glide to the new
 * position so the skeleton moves smoothly.
 */
export default function HandSkeleton({ videoRef, landmarks, tone = 'idle', reference = null, active = true }) {
  const canvasRef = useRef(null)
  const state = useRef({ target: null, shown: null, alpha: 0, tone: 'idle', reference: null, active: true, tracker: null })

  // Hand the latest reading to the drawing loop.
  useEffect(() => {
    state.current.target = landmarks
    state.current.tone = tone
    state.current.reference = reference
    state.current.active = active
  }, [landmarks, tone, reference, active])

  // Smooth tracking in the browser when available; until then (or if it fails) the server's points are used.
  useEffect(() => {
    let alive = true
    loadHandTracker().then((tracker) => {
      if (alive) state.current.tracker = tracker
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduced = prefersReducedMotion()
    let raf = 0

    const draw = () => {
      raf = requestAnimationFrame(draw)
      const s = state.current
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const W = Math.round(rect.width * dpr)
      const H = Math.round(rect.height * dpr)
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
      }
      ctx.clearRect(0, 0, W, H)

      // Where the hand is now: from the in-browser tracker every video frame when it's
      // ready, otherwise the latest server reading.
      const tracked = s.tracker ? trackFrame(s.tracker, videoRef.current) : undefined
      const fast = tracked !== undefined
      const goal = !s.active ? null : fast ? tracked : s.target

      // Glide toward the latest reading, and fade in or out as a hand appears or leaves.
      // Tracker points need only a touch of smoothing against jitter; server points glide further.
      const k = reduced ? 1 : fast ? 0.55 : 0.28
      if (goal) {
        if (!s.shown || s.shown.length !== goal.length) s.shown = goal.map((p) => [...p])
        else s.shown = s.shown.map((p, i) => [p[0] + (goal[i][0] - p[0]) * k, p[1] + (goal[i][1] - p[1]) * k])
        s.alpha += (1 - s.alpha) * (reduced ? 1 : 0.2)
      } else {
        s.alpha += (0 - s.alpha) * (reduced ? 1 : 0.15)
      }
      if (!s.shown || s.alpha < 0.02) return

      // Points are fractions of the captured frame; the video is shown with
      // object-fit: cover, so map through the same crop.
      const video = videoRef.current
      const vw = video?.videoWidth || 640
      const vh = video?.videoHeight || 480
      const scale = Math.max(W / vw, H / vh)
      const dx = (W - vw * scale) / 2
      const dy = (H - vh * scale) / 2
      const pt = ([x, y]) => [dx + x * vw * scale, dy + y * vh * scale]

      const rgb = COLOURS[s.tone] || COLOURS.idle
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const bonesPath = (pts) => {
        ctx.beginPath()
        for (const [a, b] of BONES) {
          const [x1, y1] = pt(pts[a])
          const [x2, y2] = pt(pts[b])
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
        }
      }
      const dot = ([x, y], r, fill, ring) => {
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        if (fill) {
          ctx.fillStyle = fill
          ctx.fill()
        }
        if (ring) {
          ctx.lineWidth = 2 * dpr
          ctx.strokeStyle = ring
          ctx.stroke()
        }
      }

      const guide = s.reference && s.tone !== 'good' ? fitReference(s.reference, s.shown) : null

      if (guide) {
        // Guide view, kept quiet on purpose: the target hand is one soft translucent
        // shape with a ring at each fingertip, and your hand is only its five
        // fingertips. Each fingertip turns green once it sits in its ring.
        bonesPath(guide)
        ctx.strokeStyle = `rgba(64, 224, 240, ${0.32 * s.alpha})`
        ctx.lineWidth = 20 * dpr
        ctx.stroke()

        const [wx, wy] = pt(s.shown[0])
        const [mx, my] = pt(s.shown[9])
        const near = 0.45 * Math.hypot(mx - wx, my - wy) // "close enough" grows with the hand
        TIPS.forEach((i) => {
          const target = pt(guide[i])
          const mine = pt(s.shown[i])
          const inPlace = Math.hypot(target[0] - mine[0], target[1] - mine[1]) < near
          dot(target, 11 * dpr, null, `rgba(64, 224, 240, ${0.9 * s.alpha})`)
          dot(mine, 6 * dpr, inPlace ? `rgba(46, 204, 113, ${s.alpha})` : `rgba(255, 255, 255, ${s.alpha})`, `rgba(8, 40, 46, ${0.45 * s.alpha})`)
        })
        return
      }

      // Plain view: a fine skeleton with dots only at the fingertips.
      bonesPath(s.shown)
      ctx.strokeStyle = `rgba(8, 40, 46, ${0.3 * s.alpha})`
      ctx.lineWidth = 4 * dpr
      ctx.stroke()
      ctx.strokeStyle = `rgba(${rgb}, ${0.85 * s.alpha})`
      ctx.lineWidth = 2 * dpr
      ctx.stroke()
      TIPS.forEach((i) => dot(pt(s.shown[i]), 4.5 * dpr, `rgba(${rgb}, ${s.alpha})`, `rgba(8, 40, 46, ${0.4 * s.alpha})`))
    }

    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [videoRef])

  return <canvas ref={canvasRef} className="stage__skeleton" aria-hidden="true" />
}
