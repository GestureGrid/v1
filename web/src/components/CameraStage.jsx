import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '../motion/gsap'
import { CheckIcon, PauseIcon, PlayIcon } from './icons'
import HandSkeleton from './HandSkeleton'
import { fingerTip, positionTip, referenceFor } from '../lib/handShape'

const pct = (p) => `${Math.round((p || 0) * 100)}%`

function readout(status, target) {
  switch (status.kind) {
    case 'waiting':
      return { text: 'Starting the check', tone: 'quiet' }
    case 'loading':
      return { text: 'Loading the sign checker. The first time takes a few seconds.', tone: 'quiet' }
    case 'nohand':
      return { text: 'Show your hand inside the frame', tone: 'quiet' }
    case 'paused':
      return { text: 'Checking is paused', tone: 'quiet' }
    case 'revealed':
      return { text: 'Checking stopped. Copy the photo, then continue.', tone: 'quiet' }
    case 'offline':
      return { text: "The sign checker couldn't load. Check your internet connection, then reload the page.", tone: 'alert' }
    case 'error':
      return { text: "Couldn't read that frame. Trying again.", tone: 'alert' }
    case 'correct':
      return { text: 'Sign accepted. Moving on shortly.', tone: 'good' }
    default: {
      const others = (status.top || []).filter((t) => t.letter !== status.pred).slice(0, 2)
      return {
        text: `Reading ${status.pred} at ${pct(status.conf)}`,
        aside: others.length ? `Also close: ${others.map((t) => t.letter).join(', ')}` : null,
        tone: status.pred === target ? 'near' : 'neutral',
      }
    }
  }
}

const CAMERA_MESSAGES = {
  requesting: {
    title: 'Waiting for your camera',
    body: 'Your browser will ask to use the camera. Choose Allow to start signing.',
  },
  denied: {
    title: 'Camera access is blocked',
    body: 'Allow camera access for this site in your browser (the camera icon in the address bar), then try again.',
  },
  unavailable: {
    title: 'No camera found',
    body: 'Connect a webcam, or close other apps that are using it, then try again.',
  },
  error: {
    title: "The camera didn't start",
    body: 'Another app may be using it. Close that app, then try again.',
  },
}

/**
 * The webcam view. The video itself is never animated or covered while live:
 * motion happens on the crop marks and the readout around it.
 */
// A finger tip shows only once the same advice comes up on two readings in a row,
// so it doesn't flicker while the hand is moving.
function useSteadyTip(status, target) {
  const [tip, setTip] = useState(null)
  const last = useRef({ text: null, count: 0 })
  useEffect(() => {
    const reading = ['seeing', 'wrong'].includes(status.kind)
    const text = reading ? fingerTip(status.landmarks, target) : null
    const l = last.current
    l.count = text && text === l.text ? l.count + 1 : 1
    l.text = text
    setTip(text && l.count >= 2 ? text : null)
  }, [status, target])
  return tip
}

export default function CameraStage({ camera, status, target, paused, onTogglePause, label = 'Your camera', guideKey = 'practice', guideDefault = true }) {
  const root = useRef(null)
  const live = camera.status === 'live'
  const { text, aside: closeLetters, tone } = readout(status, target)
  const [guideOn, setGuideOn] = useState(() => {
    const saved = localStorage.getItem(`gg-guide-${guideKey}`)
    return saved ? saved === 'on' : guideDefault
  })
  const toggleGuide = () => {
    setGuideOn((g) => {
      localStorage.setItem(`gg-guide-${guideKey}`, g ? 'off' : 'on')
      return !g
    })
  }
  const steadyTip = useSteadyTip(status, target)
  // Advice, most basic first: light, then framing, then fingers.
  const placeTip = ['seeing', 'wrong'].includes(status.kind) ? positionTip(status.landmarks) : null
  const lightTip = status.dark && ['nohand', 'seeing', 'wrong'].includes(status.kind) ? "It's quite dark. Face a window or turn on a light" : null
  const tip = lightTip || placeTip || steadyTip
  const aside = tip ? `Tip: ${tip}` : closeLetters
  // Marks: wide when idle, closer when a hand is read, locked when matched.
  const reading = ['seeing', 'wrong', 'correct'].includes(status.kind)
  const skeletonTone = status.kind === 'correct' ? 'good' : status.kind === 'wrong' ? 'bad' : 'idle'
  const closeness = reading ? Math.min(1, Math.max(0, status.targetP || 0)) : 0
  const markState = status.kind === 'correct' ? 'locked' : ['seeing', 'wrong'].includes(status.kind) ? 'tracking' : 'idle'

  useGSAP(() => {
    const marks = root.current.querySelectorAll('.stage__mark')
    const inset = { idle: 14, tracking: 6, locked: 0 }[markState]
    const reduced = prefersReducedMotion()
    marks.forEach((m) => {
      const sx = m.dataset.x === 'l' ? 1 : -1
      const sy = m.dataset.y === 't' ? 1 : -1
      gsap.to(m, {
        x: sx * inset,
        y: sy * inset,
        duration: reduced ? 0 : markState === 'locked' ? 0.35 : 0.6,
        ease: markState === 'locked' ? 'back.out(2)' : 'expo.out',
      })
    })
    if (markState === 'locked' && !reduced) {
      gsap.fromTo(root.current.querySelector('.stage__match'), { yPercent: 100 }, { yPercent: 0, duration: 0.5, delay: 0.1 })
    }
  }, { scope: root, dependencies: [markState] })

  return (
    <figure className={`stage stage--${markState}`} ref={root}>
      <div className="stage__frame">
        <video ref={camera.attach} className="stage__video" autoPlay playsInline muted aria-label={label} />
        {!live && (
          <div className="stage__notice" role="status">
            <strong>{CAMERA_MESSAGES[camera.status]?.title}</strong>
            <p>{CAMERA_MESSAGES[camera.status]?.body}</p>
            {camera.status !== 'requesting' && (
              <button type="button" className="btn btn--light" onClick={camera.retry}>Try again</button>
            )}
          </div>
        )}
        {live && (
          <HandSkeleton
            videoRef={camera.videoRef}
            landmarks={reading ? status.landmarks : null}
            tone={skeletonTone}
            reference={guideOn && target ? referenceFor(target) : null}
            active={!paused && !['paused', 'revealed', 'offline'].includes(status.kind)}
          />
        )}
        {status.kind === 'correct' && (
          <div className="stage__match" aria-hidden="true">
            <CheckIcon /> Matched {target}
          </div>
        )}
        {live && target && status.kind !== 'revealed' && (
          <button type="button" className="stage__guide" onClick={toggleGuide} aria-pressed={guideOn}>
            <span className="stage__guide-line" aria-hidden="true" />
            {guideOn ? 'Shape guide on' : 'Shape guide off'}
          </button>
        )}
        {['tl', 'tr', 'bl', 'br'].map((c) => (
          <span key={c} className={`stage__mark stage__mark--${c}`} data-y={c[0]} data-x={c[1]} aria-hidden="true" />
        ))}
      </div>
      {live && (
        <figcaption className="stage__bar">
          <span className={`stage__dot stage__dot--${tone}`} aria-hidden="true" />
          <span className="stage__readout">
            <span>{text}</span>
            {aside && <span className={`stage__aside${tip ? ' stage__aside--tip' : ''}`}>{aside}</span>}
          </span>
          {target && status.kind !== 'revealed' && (
            <span
              className={`meter${status.kind === 'correct' ? ' is-full' : ''}`}
              role="meter"
              aria-label={`How close to ${target}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(closeness * 100)}
            >
              <span className="meter__label">Close to {target}</span>
              <span className="meter__track">
                <span className="meter__fill" style={{ transform: `scaleX(${status.kind === 'correct' ? 1 : closeness})` }} />
              </span>
            </span>
          )}
          {onTogglePause && status.kind !== 'correct' && (
            <button type="button" className="stage__pause" onClick={onTogglePause} aria-pressed={paused}>
              {paused ? <PlayIcon /> : <PauseIcon />}
              {paused ? 'Resume checking' : 'Pause checking'}
            </button>
          )}
        </figcaption>
      )}
    </figure>
  )
}
