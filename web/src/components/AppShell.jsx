import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import WordMark from './WordMark'
import Counter from './Counter'
import LevelUpToast from './LevelUpToast'
import { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon } from './icons'
import { useTheme } from '../lib/theme'
import { useHand } from '../lib/hand'
import { useSound } from '../lib/sound'
import { useProgress } from '../lib/progress'
import { useAuth } from '../lib/auth'
import { gsap, prefersReducedMotion } from '../motion/gsap'

const LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/quiz', label: 'Random quiz' },
  { to: '/practice', label: 'Practice' },
]

export default function AppShell() {
  const { profile } = useProgress()
  const { theme, toggle: toggleTheme } = useTheme()
  const { hand, toggle: toggleHand } = useHand()
  const { muted, toggle: toggleSound } = useSound()
  const navigate = useNavigate()
  const location = useLocation()
  const navRef = useRef(null)
  const barRef = useRef(null)
  const { user, accountsEnabled, signOut } = useAuth()

  // The active-page underline glides between links instead of jumping.
  useEffect(() => {
    const nav = navRef.current
    const bar = barRef.current
    if (!nav || !bar) return
    const place = (animate) => {
      const active = nav.querySelector('a.is-active')
      if (!active) {
        gsap.to(bar, { opacity: 0, duration: 0.2 })
        return
      }
      const props = { x: active.offsetLeft, width: active.offsetWidth, opacity: 1 }
      if (animate && !prefersReducedMotion()) gsap.to(bar, { ...props, duration: 0.45 })
      else gsap.set(bar, props)
    }
    place(true)
    const onResize = () => place(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [location.pathname])

  const handleSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="topbar">
        <NavLink to="/home" className="topbar__brand" aria-label="Gesture Grid home">
          <WordMark />
        </NavLink>
        <nav className="topbar__nav" ref={navRef} aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
              {l.label}
            </NavLink>
          ))}
          <span className="topbar__bar" ref={barRef} aria-hidden="true" />
        </nav>
        <dl className="topbar__stats" aria-label="Your progress">
          <div>
            <dt>Level</dt>
            <dd><Counter value={profile.level} /></dd>
          </div>
          <div>
            <dt>XP</dt>
            <dd><Counter value={profile.totalXP} /></dd>
          </div>
          <div>
            <dt>Streak</dt>
            <dd><Counter value={profile.streak} /></dd>
          </div>
        </dl>
        <div className="topbar__user">
          <button
            type="button"
            className="topbar__hand"
            onClick={toggleHand}
            title={hand === 'left' ? 'Signing with your left hand. Switch to right.' : 'Signing with your right hand. Switch to left.'}
          >
            {hand === 'left' ? 'Left hand' : 'Right hand'}
          </button>
          <button
            type="button"
            className="topbar__theme"
            onClick={toggleSound}
            aria-pressed={muted}
            aria-label={muted ? 'Sound is off. Turn sound on' : 'Sound is on. Mute sound'}
            title={muted ? 'Turn sound on' : 'Mute sound'}
          >
            {muted ? <SoundOffIcon /> : <SoundOnIcon />}
          </button>
          <button
            type="button"
            className="topbar__theme"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <span className="topbar__name" title={user?.email || 'Guest: progress is saved in this browser only'}>
            {user?.name}
            {user?.isGuest && <span className="topbar__guest">Guest</span>}
          </span>
          {user?.isGuest && accountsEnabled ? (
            <button type="button" className="link-button" onClick={() => navigate('/?create=1')}>Save progress</button>
          ) : (
            <button type="button" className="link-button" onClick={handleSignOut}>Sign out</button>
          )}
        </div>
      </header>
      <main id="main" className="shell__main" tabIndex={-1}>
        <Outlet />
      </main>
      <LevelUpToast />
    </div>
  )
}
