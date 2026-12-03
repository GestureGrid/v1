import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap, prefersReducedMotion } from '../motion/gsap'

// Moving between sections (home, quiz, practice) sweeps two coloured panels
// across the window: a short, clear "new page" moment. Letter changes inside
// Practice don't trigger it. It sits above the page and takes no clicks.
export default function RouteCurtain() {
  const { pathname } = useLocation()
  const section = pathname.split('/')[1] || 'signin'
  const last = useRef(section)
  const root = useRef(null)

  useLayoutEffect(() => {
    const prev = last.current
    if (prev === section) return undefined
    last.current = section
    if (prefersReducedMotion()) return undefined
    const [back, front] = root.current.children
    const tl = gsap.timeline()
    tl.set([back, front], { xPercent: 0, display: 'block' })
      .to(front, { xPercent: 101, duration: 0.55, ease: 'power3.inOut' })
      .to(back, { xPercent: 101, duration: 0.55, ease: 'power3.inOut' }, 0.08)
      .set([back, front], { display: 'none' })
    return () => {
      // Undo fully, so a re-run (React StrictMode) starts the sweep cleanly.
      const unfinished = tl.progress() < 1
      tl.kill()
      gsap.set([back, front], { display: 'none' })
      if (unfinished) last.current = prev
    }
  }, [section])

  return (
    <div className="curtain" ref={root} aria-hidden="true">
      <span className="curtain__panel curtain__panel--back" />
      <span className="curtain__panel curtain__panel--front" />
    </div>
  )
}
