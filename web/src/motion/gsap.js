import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// One easing family for the whole product: confident deceleration, no bounce.
export const EASE = 'expo.out'
export const EASE_IN = 'power2.in'
gsap.defaults({ ease: EASE, duration: 0.5 })

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Entrances always state where they end. A bare .from() that runs twice (React
// StrictMode, quick re-renders) can capture a half-finished value as its end.
const TIMING = new Set(['duration', 'stagger', 'delay', 'ease', 'scrollTrigger', 'onComplete', 'immediateRender'])
const REST = { opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }

export function entrance(vars) {
  const from = {}
  const to = {}
  for (const [k, v] of Object.entries(vars)) {
    if (TIMING.has(k)) to[k] = v
    else {
      from[k] = v
      to[k] = k in REST ? REST[k] : 0
    }
  }
  // Hand styling back to CSS afterwards, so state classes (dimmed, selected) still apply.
  const props = new Set(Object.keys(from).map((k) => (k === 'opacity' ? 'opacity' : k === 'clipPath' ? 'clipPath' : 'transform')))
  to.clearProps = [...props].join(',')
  return [from, to]
}

export { gsap, ScrollTrigger, useGSAP }
