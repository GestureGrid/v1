import REF from './refLandmarks.json'

// Hand geometry for the guidance features. Points are [x, y]: the live hand in
// fractions of the camera frame (as displayed), the reference in photo pixels.

const FRAME_W = 640
const FRAME_H = 480
const PALM = [0, 1, 5, 9, 13, 17] // wrist and finger bases: the stable part of the hand

export const referenceFor = (letter) => REF[letter] || null

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const toPx = (p) => [p[0] * FRAME_W, p[1] * FRAME_H]

/**
 * Places the reference hand over the live hand: scaled, turned and moved so the
 * two palms line up, mirrored if that fits better (a left hand, or a photo taken
 * the other way round). Returns the 21 reference points in frame fractions.
 * Uses the closed-form 2D similarity fit, treating points as complex numbers.
 */
export function fitReference(ref, live) {
  if (!ref || !live || live.length !== 21) return null
  const src = PALM.map((i) => ref[i])
  const dst = PALM.map((i) => toPx(live[i]))
  const mean = (pts) => pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length], [0, 0])
  const ms = mean(src)
  const md = mean(dst)
  const xs = src.map((p) => [p[0] - ms[0], p[1] - ms[1]])
  const ys = dst.map((p) => [p[0] - md[0], p[1] - md[1]])
  const norm = xs.reduce((s, p) => s + p[0] * p[0] + p[1] * p[1], 0) || 1

  const solve = (mirror) => {
    // a = Σ conj(x)·y / Σ|x|²   (x mirrored = conj(x), so conj(conj x) = x)
    let ar = 0
    let ai = 0
    xs.forEach((x, i) => {
      const [xr, xi] = mirror ? [x[0], -x[1]] : x
      const [yr, yi] = ys[i]
      ar += xr * yr + xi * yi
      ai += xr * yi - xi * yr
    })
    ar /= norm
    ai /= norm
    const map = (p) => {
      const x = [p[0] - ms[0], (p[1] - ms[1]) * (mirror ? -1 : 1)]
      return [ar * x[0] - ai * x[1] + md[0], ai * x[0] + ar * x[1] + md[1]]
    }
    const err = src.reduce((s, p, i) => s + dist(map(p), dst[i]) ** 2, 0)
    return { map, err }
  }

  const a = solve(false)
  const b = solve(true)
  const { map } = a.err <= b.err ? a : b
  return ref.map((p) => {
    const [x, y] = map(p)
    return [x / FRAME_W, y / FRAME_H]
  })
}

// ---------- Where the hand is ----------

/** Advice about distance and framing, or null when the hand is well placed. */
export function positionTip(live) {
  if (!live || live.length !== 21) return null
  const xs = live.map((p) => p[0])
  const ys = live.map((p) => p[1])
  const atEdge = Math.min(...xs) < 0.02 || Math.max(...xs) > 0.98 || Math.min(...ys) < 0.02 || Math.max(...ys) > 0.98
  if (atEdge) return 'Keep your whole hand inside the frame'
  const size = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 0.75)
  if (size < 0.2) return 'Move your hand closer to the camera'
  if (size > 0.7) return 'Move your hand back a little'
  return null
}

// ---------- What the fingers are doing ----------

const FINGERS = [
  { name: 'index', base: 5, tip: 8 },
  { name: 'middle', base: 9, tip: 12 },
  { name: 'ring', base: 13, tip: 16 },
  { name: 'little', base: 17, tip: 20 },
]

// How far each finger reaches: tip-to-wrist over base-to-wrist (about 1 curled, 2 straight).
function measure(pts, toPoint = (p) => p) {
  const P = pts.map(toPoint)
  const palm = dist(P[0], P[9]) || 1
  return {
    fingers: FINGERS.map((f) => dist(P[f.tip], P[0]) / (dist(P[f.base], P[0]) || 1)),
    // Thumb tip to the index finger's base: small when the thumb is tucked in.
    thumb: dist(P[4], P[5]) / palm,
  }
}

/**
 * The single most useful correction, comparing the live hand with the letter's
 * reference, or null when nothing is clearly off. Distances only, so it works
 * for either hand and any rotation.
 */
export function fingerTip(live, letter) {
  const ref = referenceFor(letter)
  if (!ref || !live || live.length !== 21) return null
  const you = measure(live, toPx)
  const goal = measure(ref)

  let best = null
  you.fingers.forEach((v, i) => {
    const diff = v - goal.fingers[i]
    if (Math.abs(diff) > 0.35 && (!best || Math.abs(diff) > best.size)) {
      best = {
        size: Math.abs(diff),
        text: diff < 0 ? `Straighten your ${FINGERS[i].name} finger` : `Curl your ${FINGERS[i].name} finger in`,
      }
    }
  })
  const t = you.thumb - goal.thumb
  if (Math.abs(t) > 0.3 && (!best || Math.abs(t) * 1.2 > best.size)) {
    best = { size: Math.abs(t), text: t > 0 ? 'Bring your thumb in closer' : 'Move your thumb further out' }
  }
  return best?.text || null
}
