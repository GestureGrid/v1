import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { endGuest, getGuest, startGuest } from './session'

// Who is using the app: an account (Supabase), a guest (name only, progress stays
// in this browser), or nobody yet. `ready` is false until a saved sign-in is checked.
const AuthContext = createContext(null)

// Supabase's messages, in the app's own words.
function friendly(error) {
  const msg = (error?.message || '').toLowerCase()
  if (msg.includes('invalid login')) return 'That email and password don’t match an account.'
  if (msg.includes('email not confirmed')) return 'Confirm your email first: open the link we sent you, then sign in.'
  if (msg.includes('already registered')) return 'There’s already an account with that email. Sign in instead.'
  if (msg.includes('password should be')) return 'Use a password of at least 6 characters.'
  if (msg.includes('unable to validate email') || msg.includes('invalid format')) return 'Enter a valid email address.'
  if (msg.includes('rate limit') || msg.includes('too many')) return 'Too many tries. Wait a minute and try again.'
  if (msg.includes('failed to fetch') || msg.includes('network')) return 'Can’t reach the sign-in service. Check your internet connection.'
  return error?.message || 'Something went wrong. Try again.'
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null)
  const [guest, setGuest] = useState(getGuest)
  const [ready, setReady] = useState(!supabase)
  // Set when someone arrives from a "reset password" email.
  const [recovering, setRecovering] = useState(false)

  useEffect(() => {
    if (!supabase) return undefined
    supabase.auth.getSession().then(({ data }) => {
      setAccount(data.session?.user ?? null)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setAccount(session?.user ?? null)
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(friendly(error))
    endGuest()
    setGuest(null)
  }, [])

  // Returns true when the account is ready to use, false when the email must be confirmed first.
  const signUp = useCallback(async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name }, emailRedirectTo: `${window.location.origin}/home` },
    })
    if (error) throw new Error(friendly(error))
    // Supabase hides "already registered" behind an empty identities list.
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('There’s already an account with that email. Sign in instead.')
    }
    if (data.session) {
      endGuest()
      setGuest(null)
      return true
    }
    return false
  }, [])

  const sendReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset` })
    if (error) throw new Error(friendly(error))
  }, [])

  const setNewPassword = useCallback(async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(friendly(error))
    setRecovering(false)
  }, [])

  const continueAsGuest = useCallback((name) => {
    startGuest(name)
    setGuest(name)
  }, [])

  const signOut = useCallback(async () => {
    endGuest()
    setGuest(null)
    if (supabase && account) await supabase.auth.signOut()
  }, [account])

  const value = useMemo(() => {
    // Accounts made in the Supabase dashboard have no name: use the email's first part, capitalised.
    const fromEmail = account?.email?.split('@')[0]
    const name = account
      ? account.user_metadata?.name || (fromEmail ? fromEmail[0].toUpperCase() + fromEmail.slice(1) : 'You')
      : guest
    return {
      ready,
      accountsEnabled: Boolean(supabase),
      user: account || guest ? { id: account?.id ?? null, name, email: account?.email ?? null, isGuest: !account } : null,
      recovering,
      signIn,
      signUp,
      sendReset,
      setNewPassword,
      continueAsGuest,
      signOut,
    }
  }, [account, guest, ready, recovering, signIn, signUp, sendReset, setNewPassword, continueAsGuest, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
