import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { GridMark } from '../components/WordMark'
import { EyeIcon, EyeOffIcon } from '../components/icons'
import { getUser, signIn } from '../lib/session'
import { imageFor } from '../lib/alphabet'
import { gsap, entrance, useGSAP, prefersReducedMotion } from '../motion/gsap'

// The word GRID, fingerspelled with the app's own reference photos.
const SPELLING = ['G', 'R', 'I', 'D']

export default function Login() {
  const navigate = useNavigate()
  const root = useRef(null)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo('.login__word-line > span', ...entrance({ yPercent: 110, duration: 1, stagger: 0.08 }))
        .fromTo('.spell__hand', ...entrance({ opacity: 0, yPercent: 35, duration: 0.9, stagger: 0.09 }), '-=0.7')
        .fromTo('.spell__letter', ...entrance({ opacity: 0, y: 10, duration: 0.5, stagger: 0.09 }), '-=0.8')
        .fromTo('.login__intro', ...entrance({ opacity: 0, y: 12, duration: 0.6 }), '-=0.6')
        .fromTo('.login__form > *', ...entrance({ opacity: 0, y: 16, duration: 0.6, stagger: 0.06 }), '-=0.6')
    })
    return () => mm.revert()
  }, { scope: root })

  const shake = contextSafe(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo('.login__form', { x: 0 }, { keyframes: { x: [-8, 7, -5, 3, 0] }, duration: 0.4, ease: 'none' })
  })

  const leave = contextSafe((done) => {
    if (prefersReducedMotion()) return done()
    gsap.timeline({ onComplete: done })
      .to('.login__form', { opacity: 0, y: -12, duration: 0.3, ease: 'power2.in' })
      .to('.login__word-line > span', { yPercent: -110, duration: 0.45, stagger: 0.05, ease: 'power3.in' }, '<')
      .to('.spell__hand', { opacity: 0, yPercent: -25, duration: 0.45, stagger: 0.05, ease: 'power3.in' }, '<')
  })

  if (getUser()) return <Navigate to="/home" replace />

  const onSubmit = (e) => {
    e.preventDefault()
    if (!name.trim() || !password.trim()) {
      setError('Enter a name and a password to continue.')
      shake()
      return
    }
    setError('')
    setBusy(true)
    // Same short pause as the original sign-in, then into the app.
    setTimeout(() => {
      signIn(name.trim())
      leave(() => navigate('/home', { replace: true }))
    }, 800)
  }

  return (
    <div className="login" ref={root}>
      <section className="login__art" aria-label="Gesture Grid">
        <div className="login__brand">
          <GridMark size={26} />
        </div>
        <h1 className="login__word">
          <span className="login__word-line"><span>Gesture</span></span>
          <span className="login__word-line"><span>Grid</span></span>
        </h1>
        <ol className="spell" aria-label="The word Grid in fingerspelling">
          {SPELLING.map((l) => (
            <li key={l} className="spell__item">
              <img className="spell__hand" src={imageFor(l)} alt={`Hand sign for ${l}`} />
              <span className="spell__letter">{l}</span>
            </li>
          ))}
        </ol>
        <p className="login__intro">
          Learn the ASL alphabet with your own hand. Sign a letter to your webcam and Gesture Grid checks it as you sign.
        </p>
      </section>

      <section className="login__panel">
        <form className="login__form" onSubmit={onSubmit} noValidate>
          <h2>Sign in</h2>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              autoComplete="username"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(error) && !name.trim()}
              aria-describedby={error ? 'login-error' : undefined}
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="field__with-action">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(error) && !password.trim()}
                aria-describedby={error ? 'login-error' : undefined}
              />
              <button
                type="button"
                className="field__action"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>
          <p id="login-error" className="form-error" role="alert">{error}</p>
          <button type="submit" className="btn btn--primary btn--wide" disabled={busy}>
            {busy ? 'Signing in' : 'Sign in'}
          </button>
        </form>
      </section>
    </div>
  )
}
