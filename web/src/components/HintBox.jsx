import { useRef, useState } from 'react'
import { SIGN_HINTS } from '../lib/alphabet'
import { gsap, entrance, useGSAP, prefersReducedMotion } from '../motion/gsap'
import { BulbIcon } from './icons'

// Hints open one at a time, up to three. Parent remounts this per letter (key).
export default function HintBox({ letter }) {
  const [count, setCount] = useState(0)
  const listRef = useRef(null)
  const hints = SIGN_HINTS[letter] || []

  useGSAP(() => {
    if (!count || prefersReducedMotion()) return
    const last = listRef.current?.lastElementChild
    if (last) gsap.fromTo(last, ...entrance({ opacity: 0, y: 8, duration: 0.4 }))
  }, { dependencies: [count] })

  return (
    <div className="hints">
      {count > 0 && (
        <ol className="hints__list" ref={listRef} aria-live="polite">
          {hints.slice(0, count).map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      )}
      {count < hints.length && (
        <button type="button" className="btn btn--quiet" onClick={() => setCount((c) => c + 1)}>
          <BulbIcon />
          {count === 0 ? 'Show a hint' : `Show another hint (${count + 1} of ${hints.length})`}
        </button>
      )}
    </div>
  )
}
