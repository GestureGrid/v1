import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../motion/gsap'

// The letter to sign, set as large as a poster glyph. A new letter rises through
// a mask; a matched letter fills green from the bottom up, and a wrong reading
// (missKey changes) flashes the letter red for a moment.
export default function TargetLetter({ letter, state = 'idle', size = 'xl', missKey = 0 }) {
  const root = useRef(null)

  useGSAP(() => {
    if (prefersReducedMotion()) {
      gsap.fromTo('.target__glyph', { opacity: 0 }, { opacity: 1, duration: 0.25 })
      return
    }
    gsap.fromTo('.target__glyph', { yPercent: 105 }, { yPercent: 0, duration: 0.7 })
  }, { scope: root, dependencies: [letter] })

  useGSAP(() => {
    const fill = root.current.querySelector('.target__fill')
    if (state !== 'correct') {
      gsap.set(fill, { clipPath: 'inset(100% 0 0 0)' })
      return
    }
    if (prefersReducedMotion()) {
      gsap.set(fill, { clipPath: 'inset(0% 0 0 0)' })
      return
    }
    gsap.fromTo(fill, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.6, ease: 'power3.inOut' })
  }, { scope: root, dependencies: [state, letter] })

  useGSAP(() => {
    if (!missKey) return
    const glyph = root.current.querySelector('.target__glyph')
    const tl = gsap.timeline()
    tl.fromTo(glyph, { color: '#e23b3b' }, { color: '#e23b3b', duration: 0.35 })
      .to(glyph, { color: '#0b5563', duration: 0.6, ease: 'sine.inOut', clearProps: 'color' })
    if (!prefersReducedMotion()) {
      gsap.fromTo(glyph, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.35)' })
    }
  }, { scope: root, dependencies: [missKey] })

  return (
    <div className={`target target--${size} target--${state}`} ref={root} aria-hidden="true">
      <span className="target__glyph">
        {letter}
        <span className="target__fill">{letter}</span>
      </span>
    </div>
  )
}
