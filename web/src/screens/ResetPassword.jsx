import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GridMark } from '../components/WordMark'
import { useAuth } from '../lib/auth'

// Where the "reset your password" email lands. Supabase signs the person in from
// the link, so all that's left is choosing the new password.
export default function ResetPassword() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const linkWorked = auth.ready && auth.user && !auth.user.isGuest

  const onSubmit = async (e) => {
    e.preventDefault()
    if (password.length < 6) return setError('Use a password of at least 6 characters.')
    setBusy(true)
    setError('')
    try {
      await auth.setNewPassword(password)
      navigate('/home', { replace: true })
    } catch (err) {
      setBusy(false)
      setError(err.message)
    }
  }

  return (
    <div className="login login--single">
      <section className="login__panel">
        <form className="login__form" onSubmit={onSubmit} noValidate>
          <GridMark size={26} />
          <h2>Choose a new password</h2>
          {!auth.ready ? null : linkWorked ? (
            <>
              <div className="field">
                <label htmlFor="new-password">New password</label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-describedby="new-password-hint login-error"
                  aria-invalid={Boolean(error)}
                />
                <p id="new-password-hint" className="field__hint">At least 6 characters.</p>
              </div>
              <p id="login-error" className="form-error" role="alert">{error}</p>
              <button type="submit" className="btn btn--primary btn--wide" disabled={busy}>
                {busy ? 'Saving' : 'Save new password'}
              </button>
            </>
          ) : (
            <>
              <p className="login__lead">
                This reset link has expired or was already used. Ask for a new one from the sign-in page.
              </p>
              <Link className="btn btn--primary btn--wide" to="/">Go to sign in</Link>
            </>
          )}
        </form>
      </section>
    </div>
  )
}
