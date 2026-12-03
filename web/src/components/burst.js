import { gsap, prefersReducedMotion } from '../motion/gsap'

const COLORS = ['#C2185B', '#D9C3A0', '#0B5563', '#7FC4CF']

// Small square confetti from an element's centre. Used only for milestones
// (a new level, a finished quiz), never for every answer.
export function burst(origin, { count = 18, spread = 140 } = {}) {
  if (!origin || prefersReducedMotion()) return
  const rect = origin.getBoundingClientRect()
  const layer = document.createElement('div')
  layer.className = 'burst-layer'
  layer.setAttribute('aria-hidden', 'true')
  layer.style.left = `${rect.left + rect.width / 2}px`
  layer.style.top = `${rect.top + rect.height / 2}px`
  document.body.appendChild(layer)

  const bits = Array.from({ length: count }, (_, i) => {
    const b = document.createElement('span')
    b.className = 'burst-bit'
    b.style.background = COLORS[i % COLORS.length]
    layer.appendChild(b)
    return b
  })

  gsap.fromTo(
    bits,
    { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
    {
      x: () => gsap.utils.random(-spread, spread),
      y: () => gsap.utils.random(-spread * 0.9, spread * 0.35),
      rotation: () => gsap.utils.random(-180, 180),
      scale: () => gsap.utils.random(0.5, 1.2),
      opacity: 0,
      duration: () => gsap.utils.random(0.8, 1.2),
      ease: 'power3.out',
      onComplete: () => layer.remove(),
    },
  )
}
