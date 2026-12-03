import { useEffect, useRef, useState } from 'react'
import { useProgress } from '../lib/progress'
import { gsap, prefersReducedMotion } from '../motion/gsap'
import { burst } from './burst'

// A new level announces itself without stopping the lesson: a band slides in,
// a little confetti, and it leaves on its own.
export default function LevelUpToast() {
  const { levelUp, clearLevelUp } = useProgress()
  const [shown, setShown] = useState(null)
  const ref = useRef(null)

  useEffect(() => {
    if (levelUp) setShown(levelUp)
  }, [levelUp])

  useEffect(() => {
    if (!shown || !ref.current) return undefined
    const el = ref.current
    const reduced = prefersReducedMotion()
    const tl = gsap.timeline({
      onComplete: () => {
        setShown(null)
        clearLevelUp()
      },
    })
    tl.fromTo(el, reduced ? { opacity: 0 } : { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6 })
      .add(() => burst(el.querySelector('.levelup__num'), { count: 22 }), '-=0.3')
      .to(el, reduced ? { opacity: 0 } : { yPercent: 120, opacity: 0, duration: 0.35, ease: 'power2.in' }, '+=3')
    return () => tl.kill()
  }, [shown, clearLevelUp])

  return (
    <div className="levelup-region" aria-live="polite">
      {shown && (
        <div className="levelup" ref={ref}>
          <span className="levelup__num">{shown}</span>
          <span className="levelup__text">
            <strong>Level {shown} reached</strong>
            <span>Every 100 XP takes you up a level.</span>
          </span>
        </div>
      )}
    </div>
  )
}
