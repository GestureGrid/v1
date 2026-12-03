import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from './supabase'
import { useAuth } from './auth'

// Same storage key and fields as the original app, plus `signed`:
// how many times each letter has been signed correctly (recorded from now on).
// Guests keep progress under KEY in this browser. Accounts keep it in Supabase's
// `progress` table, with a copy under KEY:<user id> so it shows instantly.
const KEY = 'gestureGridData'
const keyFor = (userId) => (userId ? `${KEY}:${userId}` : KEY)

export const XP = { sign: 15, picture: 10, quizBonus: 50 }

export const levelFor = (xp) => Math.floor(xp / 100) + 1

const BASE = { totalXP: 0, level: 1, streak: 0, bestStreak: 0, signed: {} }

function normalise(saved) {
  const base = { ...BASE, signed: {} }
  if (!saved || typeof saved !== 'object') return base
  const merged = { ...base, ...saved, signed: { ...(saved.signed || {}) } }
  merged.bestStreak = Math.max(merged.bestStreak || 0, merged.streak || 0)
  merged.level = levelFor(merged.totalXP)
  return merged
}

function load(key = KEY) {
  try {
    return normalise(JSON.parse(localStorage.getItem(key) || 'null'))
  } catch {
    return normalise(null)
  }
}

const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const { user } = useAuth()
  const userId = user && !user.isGuest ? user.id : null
  const [profile, setProfile] = useState(() => load(keyFor(userId)))
  // Set when a level is crossed; the UI shows the moment and clears it.
  const [levelUp, setLevelUp] = useState(null)
  const keyRef = useRef(keyFor(userId))
  const saveTimer = useRef(0)

  // Someone signed in or out: show their saved progress, then bring in the account's copy.
  useEffect(() => {
    keyRef.current = keyFor(userId)
    setProfile(load(keyRef.current))
    if (!userId || !supabase) return undefined
    let alive = true
    ;(async () => {
      const { data, error } = await supabase.from('progress').select('data').eq('user_id', userId).maybeSingle()
      if (!alive) return
      if (error) {
        console.warn('Could not load saved progress; using this browser’s copy.', error.message)
        return
      }
      let next
      if (data) {
        next = normalise(data.data)
      } else {
        // First sign-in: the account starts with whatever was earned in this browser.
        const own = localStorage.getItem(keyRef.current)
        next = own ? load(keyRef.current) : load(KEY)
        await supabase.from('progress').upsert({ user_id: userId, data: next, updated_at: new Date().toISOString() })
      }
      if (!alive) return
      localStorage.setItem(keyRef.current, JSON.stringify(next))
      setProfile(next)
    })()
    return () => {
      alive = false
    }
  }, [userId])

  // Changes are sent to the account shortly after they happen, grouped together.
  const saveToAccount = useCallback(
    (next) => {
      if (!userId || !supabase) return
      clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(async () => {
        const { error } = await supabase
          .from('progress')
          .upsert({ user_id: userId, data: next, updated_at: new Date().toISOString() })
        if (error) console.warn('Progress not saved to your account yet; it will retry on the next change.', error.message)
      }, 800)
    },
    [userId],
  )

  const commit = useCallback((update) => {
    setProfile((prev) => {
      const next = update(prev)
      next.level = levelFor(next.totalXP)
      next.bestStreak = Math.max(next.bestStreak, next.streak)
      if (next.level > prev.level) setLevelUp(next.level)
      localStorage.setItem(keyRef.current, JSON.stringify(next))
      saveToAccount(next)
      return next
    })
  }, [saveToAccount])

  // A correct answer: streak +1, XP added, and for signs the letter is recorded.
  const recordCorrect = useCallback((xp, signedLetter) => {
    commit((p) => ({
      ...p,
      streak: p.streak + 1,
      totalXP: p.totalXP + xp,
      signed: signedLetter ? { ...p.signed, [signedLetter]: (p.signed[signedLetter] || 0) + 1 } : p.signed,
    }))
  }, [commit])

  const recordWrong = useCallback(() => {
    commit((p) => ({ ...p, streak: 0 }))
  }, [commit])

  const addBonus = useCallback((xp) => {
    commit((p) => ({ ...p, totalXP: p.totalXP + xp }))
  }, [commit])

  const clearLevelUp = useCallback(() => setLevelUp(null), [])

  const value = useMemo(
    () => ({ profile, levelUp, recordCorrect, recordWrong, addBonus, clearLevelUp }),
    [profile, levelUp, recordCorrect, recordWrong, addBonus, clearLevelUp],
  )
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  return useContext(ProgressContext)
}

export function levelProgress(xp) {
  const level = levelFor(xp)
  const into = xp - (level - 1) * 100
  return { level, into, toNext: 100 - into, ratio: into / 100 }
}
