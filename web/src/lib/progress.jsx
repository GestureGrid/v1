import { createContext, useCallback, useContext, useMemo, useState } from 'react'

// Same storage key and fields as the original app, plus `signed`:
// how many times each letter has been signed correctly (recorded from now on).
const KEY = 'gestureGridData'

export const XP = { sign: 15, picture: 10, quizBonus: 50 }

export const levelFor = (xp) => Math.floor(xp / 100) + 1

function load() {
  const base = { totalXP: 0, level: 1, streak: 0, bestStreak: 0, signed: {} }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!saved) return base
    const merged = { ...base, ...saved, signed: { ...(saved.signed || {}) } }
    merged.bestStreak = Math.max(merged.bestStreak || 0, merged.streak || 0)
    merged.level = levelFor(merged.totalXP)
    return merged
  } catch {
    return base
  }
}

const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const [profile, setProfile] = useState(load)
  // Set when a level is crossed; the UI shows the moment and clears it.
  const [levelUp, setLevelUp] = useState(null)

  const commit = useCallback((update) => {
    setProfile((prev) => {
      const next = update(prev)
      next.level = levelFor(next.totalXP)
      next.bestStreak = Math.max(next.bestStreak, next.streak)
      if (next.level > prev.level) setLevelUp(next.level)
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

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
