import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../motion/gsap'

// A number that counts to its new value. Starts from `from` on first mount.
// GSAP owns the text after mount; React renders only the first value, so a
// re-render can never write a stale number over a running count.
export default function Counter({ value, from = value, duration = 0.9, className }) {
  const ref = useRef(null)
  const shown = useRef(from)
  const tween = useRef(null)
  const [initial] = useState(from)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    tween.current?.kill()
    if (prefersReducedMotion() || shown.current === value) {
      shown.current = value
      el.textContent = String(value)
      return
    }
    const obj = { n: shown.current }
    tween.current = gsap.to(obj, {
      n: value,
      duration,
      ease: 'power3.out',
      onUpdate: () => {
        shown.current = obj.n
        el.textContent = String(Math.round(obj.n))
      },
      onComplete: () => {
        shown.current = value
        el.textContent = String(value)
      },
    })
  }, [value, duration])

  useEffect(() => () => tween.current?.kill(), [])

  return (
    <span ref={ref} className={className}>
      {initial}
    </span>
  )
}
