import { gsap, prefersReducedMotion } from '../motion/gsap'

// A coloured glow around the edges of the whole window: green for a correct
// answer, red for a wrong one. It sits above the page but takes no clicks and
// never covers the middle of the screen, so the camera view stays clear.
let layer = null
let tl = null

function getLayer() {
  if (layer && document.body.contains(layer)) return layer
  layer = document.createElement('div')
  layer.className = 'edge-glow'
  layer.setAttribute('aria-hidden', 'true')
  document.body.appendChild(layer)
  return layer
}

export function flashEdge(kind) {
  const el = getLayer()
  tl?.kill()
  el.classList.toggle('edge-glow--good', kind === 'good')
  el.classList.toggle('edge-glow--bad', kind === 'bad')

  if (prefersReducedMotion()) {
    // No pulsing: a faint, steady tint that fades.
    tl = gsap.timeline()
      .set(el, { opacity: 0.85, '--glow': '80px' })
      .to(el, { opacity: 0, duration: 0.6, delay: 0.4 })
    return
  }

  if (kind === 'good') {
    // One gentle swell and a slow fade.
    tl = gsap.timeline()
      .fromTo(el, { opacity: 0, '--glow': '20px' }, { opacity: 1, '--glow': '90px', duration: 0.45, ease: 'sine.out' })
      .to(el, { opacity: 0, '--glow': '50px', duration: 1.2, delay: 0.25, ease: 'sine.in' })
  } else {
    // A brief, soft flush.
    tl = gsap.timeline()
      .fromTo(el, { opacity: 0, '--glow': '20px' }, { opacity: 1, '--glow': '75px', duration: 0.25, ease: 'sine.out' })
      .to(el, { opacity: 0, '--glow': '40px', duration: 0.8, delay: 0.1, ease: 'sine.in' })
  }
}
