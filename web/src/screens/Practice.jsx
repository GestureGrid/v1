import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import CameraStage from '../components/CameraStage'
import TargetLetter from '../components/TargetLetter'
import HintBox from '../components/HintBox'
import { flashEdge } from '../components/edgeGlow'
import { CheckIcon, CrossIcon, EyeIcon, EyeOffIcon } from '../components/icons'
import { useCamera } from '../hooks/useCamera'
import { useAutoCheck } from '../hooks/useAutoCheck'
import { useProgress, XP } from '../lib/progress'
import { ALPHABET, imageFor } from '../lib/alphabet'
import { speakLetter, stopSpeaking } from '../lib/speech'
import { playCorrect, playWrong } from '../lib/sound'
import { gsap, useGSAP, prefersReducedMotion } from '../motion/gsap'

const ADVANCE_MS = 2000

export default function Practice() {
  const params = useParams()
  const navigate = useNavigate()
  const { profile, recordCorrect, recordWrong } = useProgress()
  const camera = useCamera()
  const root = useRef(null)
  const stripRef = useRef(null)
  const markerRef = useRef(null)
  const advanceTimer = useRef(null)

  const [showRef, setShowRef] = useState(true)
  const [solved, setSolved] = useState(false)
  const [lastWrong, setLastWrong] = useState(null)
  const [attempts, setAttempts] = useState(0)
  const [announce, setAnnounce] = useState('')

  const requested = params.letter?.toUpperCase()
  const letter = ALPHABET.includes(requested) ? requested : null
  const fallback = ALPHABET.find((l) => !profile.signed[l]) || 'A'

  // Fresh state for every letter, reset during render so no frame shows the old outcome.
  const [shownLetter, setShownLetter] = useState(letter)
  if (shownLetter !== letter) {
    setShownLetter(letter)
    setSolved(false)
    setLastWrong(null)
    setAttempts(0)
  }
  useEffect(() => () => clearTimeout(advanceTimer.current), [letter])

  // Say each new letter out loud.
  useEffect(() => {
    speakLetter(letter)
    return stopSpeaking
  }, [letter])

  const go = useCallback((l) => navigate(`/practice/${l}`), [navigate])
  const nextLetter = letter ? ALPHABET[(ALPHABET.indexOf(letter) + 1) % ALPHABET.length] : 'A'

  const onCorrect = useCallback(() => {
    recordCorrect(XP.sign, letter)
    flashEdge('good')
    playCorrect()
    setSolved(true)
    setAnnounce(`Correct. That is ${letter}. Plus ${XP.sign} XP. Moving to ${nextLetter}.`)
    advanceTimer.current = setTimeout(() => go(nextLetter), ADVANCE_MS)
  }, [letter, nextLetter, go, recordCorrect])

  const onWrong = useCallback((s) => {
    recordWrong()
    flashEdge('bad')
    playWrong()
    setLastWrong(s.pred)
    setAttempts((a) => a + 1)
    setAnnounce(`Not quite. That looked like ${s.pred}.`)
  }, [recordWrong])

  const check = useAutoCheck({
    videoRef: camera.videoRef,
    active: Boolean(letter) && camera.status === 'live' && !solved,
    target: letter,
    onCorrect,
    onWrong,
  })

  // The selection marker slides to the chosen letter on the strip.
  useLayoutEffect(() => {
    const strip = stripRef.current
    const marker = markerRef.current
    if (!strip || !marker || !letter) return
    const cell = strip.querySelector(`[data-letter="${letter}"]`)
    if (!cell) return
    const props = { x: cell.offsetLeft, y: cell.offsetTop, width: cell.offsetWidth, height: cell.offsetHeight }
    const first = !marker.dataset.placed
    marker.dataset.placed = '1'
    if (first || prefersReducedMotion()) gsap.set(marker, props)
    else gsap.to(marker, { ...props, duration: 0.5 })
    cell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [letter])

  useEffect(() => {
    const onResize = () => {
      const cell = stripRef.current?.querySelector(`[data-letter="${letter}"]`)
      if (cell) gsap.set(markerRef.current, { x: cell.offsetLeft, y: cell.offsetTop, width: cell.offsetWidth, height: cell.offsetHeight })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [letter])

  useGSAP(() => {
    if (!showRef || prefersReducedMotion()) return
    gsap.fromTo('.practice__photo', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power3.inOut' })
  }, { scope: root, dependencies: [letter, showRef] })

  useGSAP(() => {
    if (!lastWrong || prefersReducedMotion()) return
    gsap.fromTo('.quiz__miss', { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
  }, { scope: root, dependencies: [attempts] })

  if (!letter) return <Navigate to={`/practice/${fallback}`} replace />

  const signedN = profile.signed[letter] || 0

  return (
    <div className="practice" ref={root}>
      <header className="practice__head">
        <h1 className="quiz__title">Practice</h1>
        <p className="practice__sub">Pick any letter. A correct sign moves you on to the next one.</p>
      </header>

      <nav className="strip" aria-label="Choose a letter to practise">
        <div className="strip__inner">
        <span className="strip__marker" ref={markerRef} aria-hidden="true" />
        <ul className="strip__grid" ref={stripRef}>
          {ALPHABET.map((l) => (
            <li key={l} data-letter={l}>
              <button
                type="button"
                className={`strip__cell${l === letter ? ' is-selected' : ''}${profile.signed[l] ? ' is-signed' : ''}`}
                onClick={() => go(l)}
                aria-current={l === letter ? 'true' : undefined}
                aria-label={`${l}${profile.signed[l] ? `, signed ${profile.signed[l]} ${profile.signed[l] === 1 ? 'time' : 'times'}` : ''}`}
              >
                {l}
              </button>
            </li>
          ))}
        </ul>
        </div>
      </nav>

      <p className="visually-hidden" aria-live="polite">{announce}</p>

      <div className="practice__body">
        <section className="practice__ref" aria-label={`Letter ${letter}`}>
          <div className="practice__letterline">
            <TargetLetter letter={letter} state={solved ? 'correct' : 'idle'} missKey={attempts} size="lg" />
            <div className="practice__meta">
              <p className="practice__signed">
                {signedN ? `Signed correctly ${signedN} ${signedN === 1 ? 'time' : 'times'}` : 'Not signed yet'}
              </p>
              <button type="button" className="btn btn--quiet" onClick={() => setShowRef((s) => !s)} aria-pressed={showRef}>
                {showRef ? <EyeOffIcon /> : <EyeIcon />}
                {showRef ? 'Hide reference' : 'Show reference'}
              </button>
              <div className="prompt__nav">
                <button type="button" className="btn btn--ghost" onClick={() => go(nextLetter)}>Next letter: {nextLetter}</button>
                {solved && (
                  <button type="button" className="link-button" onClick={() => { clearTimeout(advanceTimer.current); setSolved(false); check.restart() }}>
                    Stay on {letter}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <CameraStage
          camera={camera}
          status={check.status}
          target={letter}
          paused={check.paused}
          onTogglePause={check.togglePause}
        />

        <div className="tools">
          {showRef && (
            <figure className="practice__figure">
              <img className="practice__photo" src={imageFor(letter)} alt={`Hand sign for ${letter}`} />
            </figure>
          )}

          {solved ? (
            <p className="prompt__result prompt__result--good">
              <CheckIcon /> <span><strong>Correct.</strong> +{XP.sign} XP. Moving to {nextLetter}.</span>
            </p>
          ) : (
            lastWrong && (
              <p className="quiz__miss prompt__result prompt__result--miss">
                <CrossIcon />
                <span><strong>Not quite.</strong> That looked like {lastWrong}. Compare with the photo and hold it.</span>
              </p>
            )
          )}

          <HintBox key={letter} letter={letter} />

        </div>
      </div>
    </div>
  )
}
