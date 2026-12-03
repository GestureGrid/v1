import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Counter from '../components/Counter'
import { burst } from '../components/burst'
import { useProgress } from '../lib/progress'
import { gsap, entrance, useGSAP } from '../motion/gsap'

const RESULT_TEXT = { correct: 'correct', missed: 'missed', skipped: 'skipped' }

export default function Completion({ letters, results, types, xpEarned, startStreak, onRestart }) {
  const { profile } = useProgress()
  const root = useRef(null)
  const correct = results.filter((r) => r === 'correct').length
  const signsRight = results.filter((r, i) => r === 'correct' && types[i] === 'sign').length
  const signsAsked = types.filter((t) => t === 'sign').length
  const picsRight = results.filter((r, i) => r === 'correct' && types[i] === 'picture').length
  const picsAsked = types.length - signsAsked
  const missed = letters.filter((_, i) => results[i] !== 'correct')

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline()
        .fromTo('.done__title > span', ...entrance({ yPercent: 105, duration: 0.8 }))
        .fromTo('.done__score', ...entrance({ opacity: 0, scale: 0.92, duration: 0.8 }), '-=0.4')
        .add(() => burst(root.current.querySelector('.done__score'), { count: 28, spread: 180 }), '-=0.4')
        .fromTo('.done__strip li', ...entrance({ opacity: 0, y: 12, duration: 0.4, stagger: 0.03 }), '-=0.5')
        .fromTo('.done__facts > div', ...entrance({ opacity: 0, y: 12, duration: 0.5, stagger: 0.07 }), '-=0.4')
        .fromTo('.done__actions > *', ...entrance({ opacity: 0, y: 10, duration: 0.4, stagger: 0.06 }), '-=0.3')
    })
    return () => mm.revert()
  }, { scope: root })

  return (
    <div className="done" ref={root}>
      <header className="done__hero bleed">
        <h1 className="done__title"><span className="mask"><span>Quiz complete</span></span></h1>

        <p className="done__score" aria-label={`You scored ${correct} out of ${letters.length}`}>
          <Counter value={correct} from={0} duration={1.4} className="done__num" />
          <span className="done__of">/ {letters.length}</span>
        </p>
      </header>

      <ol className="done__strip" aria-label="Your answers, letter by letter">
        {letters.map((l, i) => (
          <li key={l} className={`is-${results[i] || 'skipped'}`}>
            <span className="done__letter">{l}</span>
            <span className="visually-hidden">{RESULT_TEXT[results[i]] || 'skipped'}</span>
          </li>
        ))}
      </ol>
      <p className="done__legend">
        <span className="key key--correct" /> Correct <span className="key key--missed" /> Missed
        <span className="key key--skipped" /> Skipped
      </p>

      <dl className="done__facts">
        <div>
          <dt>Signs matched</dt>
          <dd>{signsRight} of {signsAsked}</dd>
        </div>
        <div>
          <dt>Pictures named</dt>
          <dd>{picsRight} of {picsAsked}</dd>
        </div>
        <div>
          <dt>XP earned</dt>
          <dd>+<Counter value={xpEarned} from={0} duration={1.2} /></dd>
        </div>
        <div>
          <dt>Streak</dt>
          <dd>{profile.streak}{profile.streak > startStreak ? ` (up from ${startStreak})` : ''}</dd>
        </div>
        <div>
          <dt>Level</dt>
          <dd>{profile.level}</dd>
        </div>
      </dl>
      <p className="done__note">Includes the 50 XP bonus for finishing the quiz.</p>

      <div className="done__actions">
        <button type="button" className="btn btn--primary" onClick={onRestart}>Start a new quiz</button>
        {missed.length > 0 && (
          <Link className="btn btn--ghost" to={`/practice/${missed[0]}`}>Practise {missed[0]}, your first missed letter</Link>
        )}
        <Link className="link-button" to="/home">Back to home</Link>
      </div>
    </div>
  )
}
