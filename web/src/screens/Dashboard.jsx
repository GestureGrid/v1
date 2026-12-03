import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Counter from '../components/Counter'
import { useProgress, levelProgress } from '../lib/progress'
import { useAuth } from '../lib/auth'
import { ALPHABET, imageFor } from '../lib/alphabet'
import { gsap, entrance, useGSAP } from '../motion/gsap'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const { profile } = useProgress()
  const root = useRef(null)
  const name = useAuth().user?.name
  const lp = levelProgress(profile.totalXP)
  const signedCount = ALPHABET.filter((l) => profile.signed[l]).length
  // The name, fingerspelled: letters only, at most 12 hands so the row stays one line.
  const nameLetters = (name || '').toUpperCase().split('').filter((c) => ALPHABET.includes(c)).slice(0, 12)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // One orchestrated arrival for the top of the page.
      gsap.timeline()
        .fromTo('.home__title > span', ...entrance({ yPercent: 105, duration: 0.9, stagger: 0.07 }))
        .fromTo('.namesign__item', ...entrance({ opacity: 0, yPercent: 40, duration: 0.6, stagger: 0.06 }), '-=0.6')
        .fromTo('.home__lead, .home__actions', ...entrance({ opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }), '-=0.5')
        .fromTo('.ledger__row', ...entrance({ opacity: 0, duration: 0.5, stagger: 0.06 }), '-=0.5')
        .fromTo('.ledger__fill', { scaleX: 0 }, { scaleX: lp.ratio, duration: 1.1, ease: 'power3.out' }, '-=0.5')

      // Further down, the alphabet and the steps arrive as the reader reaches them.
      gsap.fromTo('.letters__cell', ...entrance({
        opacity: 0,
        y: 18,
        duration: 0.5,
        stagger: { each: 0.025, from: 'start' },
        scrollTrigger: { trigger: '.letters', start: 'top 80%', once: true },
      }))
      gsap.fromTo('.steps__item', ...entrance({
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.12,
        scrollTrigger: { trigger: '.steps', start: 'top 85%', once: true },
      }))
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('.ledger__fill', { scaleX: lp.ratio })
    })
    return () => mm.revert()
  }, { scope: root })

  return (
    <div className="home" ref={root}>
      <section className="home__top bleed">
        <div className="home__intro">
          <h1 className="home__title">
            <span className="mask"><span>{greeting()},</span></span>{' '}
            <span className="mask"><span>{name}.</span></span>
          </h1>
          {nameLetters.length > 0 && (
            <ol className="namesign" aria-label={`Your name in fingerspelling: ${nameLetters.join('-')}`}>
              {nameLetters.map((l, i) => (
                <li key={i} className="namesign__item">
                  <img src={imageFor(l)} alt="" />
                  <span>{l}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="home__lead">
            Sign each letter of the ASL alphabet to your webcam. Gesture Grid reads your hand and tells you when it
            matches, so you learn the shape by making it.
          </p>
          <div className="home__actions">
            <Link className="btn btn--primary" to="/quiz">Start random quiz</Link>
            <Link className="btn btn--outline-light" to="/practice">Practise a letter</Link>
          </div>
        </div>

        <aside className="ledger" aria-label="Your progress">
          <div className="ledger__row ledger__row--level">
            <span className="ledger__label">Level</span>
            <span className="ledger__big"><Counter value={lp.level} from={1} /></span>
          </div>
          <div className="ledger__row">
            <div
              className="ledger__track"
              role="progressbar"
              aria-label={`Progress to level ${lp.level + 1}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={lp.into}
            >
              <span className="ledger__fill" style={{ transform: `scaleX(${lp.ratio})` }} />
            </div>
            <p className="ledger__note">
              <Counter value={lp.into} from={0} /> of 100 XP to level {lp.level + 1}
            </p>
          </div>
          <dl className="ledger__row ledger__stats">
            <div>
              <dt>Total XP</dt>
              <dd><Counter value={profile.totalXP} from={0} /></dd>
            </div>
            <div>
              <dt>Streak</dt>
              <dd><Counter value={profile.streak} from={0} /></dd>
            </div>
            <div>
              <dt>Best streak</dt>
              <dd><Counter value={profile.bestStreak} from={0} /></dd>
            </div>
          </dl>
          <div className="ledger__row ledger__signed">
            <span className="ledger__label">Letters signed</span>
            <span><Counter value={signedCount} from={0} /> of 26</span>
          </div>
        </aside>
      </section>

      <section className="letters" aria-labelledby="letters-title">
        <div className="section-head">
          <h2 id="letters-title">The alphabet</h2>
          <p>
            Choose a letter to practise it. Letters you have signed correctly are filled sand and show a count.
          </p>
        </div>
        <ul className="letters__grid">
          {ALPHABET.map((l) => {
            const n = profile.signed[l] || 0
            return (
              <li key={l} className="letters__cell">
                <Link to={`/practice/${l}`} className={`letters__link${n ? ' is-signed' : ''}`} aria-label={n ? `${l}, signed ${n} ${n === 1 ? 'time' : 'times'}` : `${l}, not signed yet`}>
                  <span className="letters__glyph">{l}</span>
                  <img className="letters__hand" src={imageFor(l)} alt="" loading="lazy" />
                  {n > 0 && <span className="letters__count">{n}×</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="steps bleed" aria-labelledby="steps-title">
        <h2 id="steps-title" className="steps__title">How a lesson works</h2>
        <ol className="steps__list">
          <li className="steps__item">
            <h3>See the letter</h3>
            <p>Each question shows one letter, large. Open the reference photo or a hint if you need one.</p>
          </li>
          <li className="steps__item">
            <h3>Sign it to the camera</h3>
            <p>Hold your hand inside the frame. Gesture Grid reads it a few times a second, with no button to press.</p>
          </li>
          <li className="steps__item">
            <h3>Get it checked</h3>
            <p>Hold the shape steady. A match earns 15 XP; a near miss tells you what it saw instead.</p>
          </li>
        </ol>
      </section>
    </div>
  )
}
