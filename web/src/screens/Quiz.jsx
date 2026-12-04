import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CameraStage from '../components/CameraStage'
import TargetLetter from '../components/TargetLetter'
import HintBox from '../components/HintBox'
import Completion from './Completion'
import { CheckIcon, CrossIcon } from '../components/icons'
import { useCamera } from '../hooks/useCamera'
import { useAutoCheck } from '../hooks/useAutoCheck'
import { flashEdge } from '../components/edgeGlow'
import { useProgress, XP } from '../lib/progress'
import { ALPHABET, imageFor, shuffle } from '../lib/alphabet'
import { speakLetter, stopSpeaking } from '../lib/speech'
import { playCorrect, playWrong } from '../lib/sound'
import { gsap, entrance, useGSAP, prefersReducedMotion } from '../motion/gsap'

const REVEAL_AFTER = 4 // wrong attempts before the answer is shown
const ADVANCE_MS = 2000

function newQuiz() {
  const letters = shuffle(ALPHABET)
  return {
    letters,
    // About four in five questions ask you to sign; the rest show a sign to name.
    types: letters.map(() => (Math.random() < 0.8 ? 'sign' : 'picture')),
    results: letters.map(() => null),
  }
}

function pictureOptions(answer) {
  const wrong = shuffle(ALPHABET.filter((l) => l !== answer)).slice(0, 3)
  return shuffle([answer, ...wrong])
}

export default function Quiz() {
  const { profile, recordCorrect, recordWrong, addBonus } = useProgress()
  const camera = useCamera()
  const root = useRef(null)

  const [quiz, setQuiz] = useState(newQuiz)
  const [index, setIndex] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [lastWrong, setLastWrong] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [picked, setPicked] = useState(null)
  const [solved, setSolved] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [summary, setSummary] = useState(null)
  const [startStreak] = useState(profile.streak)
  const earned = useRef(0)
  const advanceTimer = useRef(null)

  const letter = quiz.letters[index]
  const type = quiz.types[index]
  const options = useMemo(() => (type === 'picture' ? pictureOptions(letter) : []), [type, letter])
  const score = quiz.results.filter((r) => r === 'correct').length

  const setResult = (value) =>
    setQuiz((q) => ({ ...q, results: q.results.map((r, i) => (i === index ? value : r)) }))

  const finish = useCallback(() => {
    addBonus(XP.quizBonus)
    earned.current += XP.quizBonus
    setSummary({ xp: earned.current })
  }, [addBonus])

  const next = useCallback(() => {
    clearTimeout(advanceTimer.current)
    if (index >= quiz.letters.length - 1) {
      finish()
      return
    }
    setIndex((i) => i + 1)
    setAttempts(0)
    setLastWrong(null)
    setRevealed(false)
    setPicked(null)
    setSolved(false)
  }, [index, quiz.letters.length, finish])

  useEffect(() => () => clearTimeout(advanceTimer.current), [])

  // Say each new letter out loud. Picture questions stay silent: saying the letter would give the answer away.
  useEffect(() => {
    if (type === 'sign') speakLetter(letter)
    return stopSpeaking
  }, [quiz, index, type, letter])

  const onCorrect = useCallback(() => {
    recordCorrect(XP.sign, letter)
    flashEdge('good')
    playCorrect()
    earned.current += XP.sign
    setResult('correct')
    setSolved(true)
    setAnnounce(`Correct. That is ${letter}. Plus ${XP.sign} XP.`)
    advanceTimer.current = setTimeout(next, ADVANCE_MS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter, next, recordCorrect])

  const onWrong = useCallback((s) => {
    recordWrong()
    flashEdge('bad')
    playWrong()
    setLastWrong(s.pred)
    setAttempts((a) => {
      const n = a + 1
      if (n >= REVEAL_AFTER) setRevealed(true)
      return n
    })
    setAnnounce(`Not quite. That looked like ${s.pred}.`)
  }, [recordWrong])

  const signing = type === 'sign' && !summary
  const check = useAutoCheck({
    videoRef: camera.videoRef,
    active: signing && camera.status === 'live' && !revealed && !solved,
    target: letter,
    onCorrect,
    onWrong,
  })

  const choose = useCallback((choice) => {
    if (picked) return
    setPicked(choice)
    if (choice === letter) {
      recordCorrect(XP.picture)
      flashEdge('good')
      playCorrect()
      earned.current += XP.picture
      setResult('correct')
      setAnnounce(`Correct. It is ${letter}. Plus ${XP.picture} XP.`)
    } else {
      recordWrong()
      flashEdge('bad')
      playWrong()
      setResult('missed')
      setAnnounce(`Not this time. It is ${letter}.`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked, letter, recordCorrect, recordWrong])

  const skip = () => {
    setResult(revealed ? 'missed' : 'skipped')
    next()
  }

  // Keys 1–4 pick an answer; Enter moves on once a question is answered.
  useEffect(() => {
    const onKey = (e) => {
      if (summary || e.target.closest?.('input, textarea')) return
      if (type === 'picture' && !picked && e.key >= '1' && e.key <= '4') choose(options[Number(e.key) - 1])
      else if (e.key === 'Enter' && (picked || solved)) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [type, picked, solved, options, choose, next, summary])

  // Question change: the prompt column and the progress tick move together.
  useGSAP(() => {
    if (prefersReducedMotion() || summary) return
    gsap.fromTo('.quiz__swap', ...entrance({ opacity: 0, y: 14, duration: 0.5, stagger: 0.05 }))
    gsap.fromTo('.choice', ...entrance({ opacity: 0, y: 16, duration: 0.45, stagger: 0.06, delay: 0.1 }))
  }, { scope: root, dependencies: [index, summary] })

  // A wrong reading nudges the message, gently, so it registers without scolding.
  useGSAP(() => {
    if (!lastWrong || prefersReducedMotion()) return
    gsap.fromTo('.quiz__miss', { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
  }, { scope: root, dependencies: [attempts] })

  // The reveal wipes the reference photo in from the top.
  useGSAP(() => {
    if (!revealed || prefersReducedMotion()) return
    gsap.fromTo('.reveal__photo', ...entrance({ clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'power3.inOut' }))
    gsap.fromTo('.reveal__text > *', ...entrance({ opacity: 0, y: 10, duration: 0.5, stagger: 0.08, delay: 0.3 }))
  }, { scope: root, dependencies: [revealed] })

  const restart = () => {
    setQuiz(newQuiz())
    setIndex(0)
    setAttempts(0)
    setLastWrong(null)
    setRevealed(false)
    setPicked(null)
    setSolved(false)
    setSummary(null)
    earned.current = 0
  }

  if (summary) {
    return (
      <Completion
        letters={quiz.letters}
        results={quiz.results}
        types={quiz.types}
        xpEarned={summary.xp}
        startStreak={startStreak}
        onRestart={restart}
      />
    )
  }

  return (
    <div className="quiz" ref={root}>
      <header className="quiz__head">
        <div>
          <h1 className="quiz__title">Random quiz</h1>
          <p className="quiz__count">
            Question <strong>{index + 1}</strong> of {quiz.letters.length}
            <span className="quiz__score">Score {score}</span>
          </p>
        </div>
        <ol className="ticks" aria-label={`Quiz progress: question ${index + 1} of ${quiz.letters.length}`}>
          {quiz.results.map((r, i) => (
            <li
              key={i}
              className={`ticks__tick${i === index ? ' is-current' : ''}${r ? ` is-${r}` : ''}`}
              title={r ? `${quiz.letters[i]}: ${r}` : undefined}
            />
          ))}
        </ol>
        <Link to="/home" className="link-button">Leave quiz</Link>
      </header>

      <p className="visually-hidden" aria-live="polite">{announce}</p>

      {type === 'sign' ? (
        <div className="quiz__body quiz__body--sign">
          <section className="prompt" aria-labelledby="prompt-title">
            <h2 id="prompt-title" className="prompt__label quiz__swap">Sign the letter</h2>
            <div className="quiz__swap practice__letterline">
              <TargetLetter letter={letter} state={solved ? 'correct' : 'idle'} missKey={attempts} />
              <span className="visually-hidden">{letter}</span>
              {/* Skip sits beside the letter so it is always in view, whatever opens below. */}
              {!revealed && !solved && (
                <div className="practice__meta">
                  <button type="button" className="btn btn--ghost" onClick={skip}>Skip letter</button>
                </div>
              )}
            </div>
          </section>

          <CameraStage
            camera={camera}
            status={revealed ? { kind: 'revealed' } : check.status}
            target={letter}
            guideKey="quiz"
            guideDefault={false}
            paused={check.paused}
            onTogglePause={revealed ? undefined : check.togglePause}
          />

          <div className="tools">
            {revealed ? (
              <div className="reveal">
                <img className="reveal__photo" src={imageFor(letter)} alt={`Hand sign for ${letter}`} />
                <div className="reveal__text">
                  <p><strong>Here is {letter}.</strong> Copy this shape, then carry on to the next letter.</p>
                  <button type="button" className="btn btn--primary" onClick={skip}>Continue</button>
                </div>
              </div>
            ) : solved ? (
              <p className="prompt__result prompt__result--good quiz__swap">
                <CheckIcon /> <span><strong>Correct.</strong> +{XP.sign} XP. Next letter coming up.</span>
              </p>
            ) : (
              <>
                {/* Once there is feedback, the instruction gives way to it, so the screen doesn't grow. */}
                {!lastWrong && (
                  <p className="prompt__how quiz__swap">
                    Hold your hand up inside the frame and keep it steady. It is checked automatically.
                  </p>
                )}
                {lastWrong && (
                  <p className="quiz__miss prompt__result prompt__result--miss">
                    <CrossIcon />
                    <span>
                      <strong>Not quite.</strong> That looked like {lastWrong}. Adjust your hand and hold it.
                    </span>
                  </p>
                )}
                <div className="prompt__tools quiz__swap">
                  <HintBox key={letter} letter={letter} />
                  <p className="prompt__attempts">
                    Attempts <strong>{attempts}</strong> of {REVEAL_AFTER}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="quiz__body quiz__body--picture">
          <figure className="specimen quiz__swap">
            <img src={imageFor(letter)} alt="A hand sign from the ASL alphabet" />
          </figure>
          <section className="choices-wrap" aria-labelledby="pic-title">
            <h2 id="pic-title" className="prompt__label quiz__swap">Which letter is this sign?</h2>
            <div className="choices" role="group" aria-labelledby="pic-title">
              {options.map((o, i) => {
                const state = !picked ? '' : o === letter ? ' is-right' : o === picked ? ' is-wrong' : ' is-dim'
                return (
                  <button
                    key={o}
                    type="button"
                    className={`choice${state}`}
                    onClick={() => choose(o)}
                    disabled={Boolean(picked)}
                    aria-describedby={picked ? 'pic-result' : undefined}
                  >
                    <span className="choice__key">{i + 1}</span>
                    <span className="choice__letter">{o}</span>
                    {picked && o === letter && <CheckIcon className="choice__icon" />}
                    {picked && o === picked && o !== letter && <CrossIcon className="choice__icon" />}
                  </button>
                )
              })}
            </div>
            {picked ? (
              <div className="choices__after">
                <p id="pic-result" className={`prompt__result ${picked === letter ? 'prompt__result--good' : 'prompt__result--miss'}`}>
                  {picked === letter ? <CheckIcon /> : <CrossIcon />}
                  <span>
                    {picked === letter ? (
                      <><strong>Correct.</strong> It is {letter}. +{XP.picture} XP.</>
                    ) : (
                      <><strong>Not this time.</strong> It is {letter}, not {picked}.</>
                    )}
                  </span>
                </p>
                <button type="button" className="btn btn--primary" onClick={next} autoFocus>
                  {index >= quiz.letters.length - 1 ? 'See results' : 'Next question'}
                </button>
              </div>
            ) : (
              <p className="prompt__how">Press 1 to 4, or choose a letter.</p>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
