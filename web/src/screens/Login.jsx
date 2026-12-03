import { useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { GridMark } from '../components/WordMark'
import { EyeIcon, EyeOffIcon } from '../components/icons'
import { useAuth } from '../lib/auth'
import { imageFor } from '../lib/alphabet'
import { gsap, entrance, useGSAP, prefersReducedMotion } from '../motion/gsap'

// The word GRID, fingerspelled with the app's own reference photos.
const SPELLING = ['G', 'R', 'I', 'D']

const TITLES = {
  signin: 'Sign in',
  signup: 'Create an account',
  forgot: 'Reset your password',
  guest: 'Try without an account',
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const auth = useAuth()
  const root = useRef(null)
  const [mode, setMode] = useState(() => (!auth.accountsEnabled ? 'guest' : params.get('create') ? 'signup' : 'signin'))
  const [name, setName] = useState(auth.user?.isGuest ? auth.user.name : '')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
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

  // Signed in already (a guest coming to save progress is the exception).
  const savingGuest = auth.user?.isGuest && params.get('create')
  if (!auth.ready) return null
  if (auth.user && !savingGuest) return <Navigate to="/home" replace />

  const switchTo = (next) => {
    setMode(next)
    setError('')
    setNote('')
  }

  const fail = (message) => {
    setError(message)
    shake()
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setNote('')
    const n = name.trim()
    const em = email.trim()
    if ((mode === 'signup' || mode === 'guest') && !n) return fail('Enter your name.')
    if (mode !== 'guest' && !EMAIL.test(em)) return fail('Enter a valid email address.')
    if (mode === 'signup' && password.length < 6) return fail('Use a password of at least 6 characters.')
    if (mode === 'signin' && !password) return fail('Enter your password.')

    setBusy(true)
    try {
      if (mode === 'guest') {
        auth.continueAsGuest(n)
      } else if (mode === 'signin') {
        await auth.signIn(em, password)
      } else if (mode === 'signup') {
        const ready = await auth.signUp(n, em, password)
        if (!ready) {
          setBusy(false)
          setPassword('')
          setMode('signin')
          setNote(`Almost done. We sent a link to ${em}. Open it to confirm your email, then sign in here.`)
          return
        }
      } else if (mode === 'forgot') {
        await auth.sendReset(em)
        setBusy(false)
        setNote(`If ${em} has an account, a reset link is on its way. Check your inbox.`)
        return
      }
      leave(() => navigate('/home', { replace: true }))
    } catch (err) {
      setBusy(false)
      fail(err.message)
    }
  }

  const submitLabel = {
    signin: busy ? 'Signing in' : 'Sign in',
    signup: busy ? 'Creating account' : 'Create account',
    forgot: busy ? 'Sending' : 'Send reset link',
    guest: 'Start practising',
  }[mode]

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
          {auth.accountsEnabled && (mode === 'signin' || mode === 'signup') && (
            <div className="auth-switch" role="group" aria-label="Account">
              <button type="button" aria-pressed={mode === 'signin'} onClick={() => switchTo('signin')}>Sign in</button>
              <button type="button" aria-pressed={mode === 'signup'} onClick={() => switchTo('signup')}>Create account</button>
            </div>
          )}
          <h2>{savingGuest && mode === 'signup' ? 'Save your progress' : TITLES[mode]}</h2>
          {mode === 'signup' && (
            <p className="login__lead">
              {savingGuest
                ? 'Your XP, level and signed letters move into the new account.'
                : 'Your progress is saved to your account, on any device.'}
            </p>
          )}
          {mode === 'forgot' && <p className="login__lead">Enter your account’s email and we’ll send you a link to choose a new password.</p>}
          {mode === 'guest' && (
            <p className="login__lead">
              {auth.accountsEnabled
                ? 'Your progress is saved in this browser only. You can create an account later and keep it.'
                : 'Your progress is saved in this browser.'}
            </p>
          )}

          {(mode === 'signup' || mode === 'guest') && (
            <div className="field">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(error) && !name.trim()}
                aria-describedby={error ? 'login-error' : undefined}
              />
            </div>
          )}
          {mode !== 'guest' && (
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(error) && !EMAIL.test(email.trim())}
                aria-describedby={error ? 'login-error' : undefined}
              />
            </div>
          )}
          {(mode === 'signin' || mode === 'signup') && (
            <div className="field">
              <div className="field__labels">
                <label htmlFor="password">Password</label>
                {mode === 'signin' && (
                  <button type="button" className="link-button field__aside" onClick={() => switchTo('forgot')}>
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="field__with-action">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(error) && !password}
                  aria-describedby={[error && 'login-error', mode === 'signup' && 'password-hint'].filter(Boolean).join(' ') || undefined}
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
              {mode === 'signup' && <p id="password-hint" className="field__hint">At least 6 characters.</p>}
            </div>
          )}

          <p id="login-error" className="form-error" role="alert">{error}</p>
          <p className="form-note" role="status">{note}</p>
          <button type="submit" className="btn btn--primary btn--wide" disabled={busy}>
            {submitLabel}
          </button>

          {auth.accountsEnabled && (
            <div className="login__alt">
              {mode === 'forgot' || mode === 'guest' ? (
                <button type="button" className="link-button" onClick={() => switchTo('signin')}>
                  Back to sign in
                </button>
              ) : savingGuest ? (
                <button type="button" className="link-button" onClick={() => navigate('/home')}>
                  Keep practising as a guest
                </button>
              ) : (
                <button type="button" className="link-button" onClick={() => switchTo('guest')}>
                  Try without an account
                </button>
              )}
            </div>
          )}
        </form>
      </section>
    </div>
  )
}
