import { useCallback, useState } from 'react'

// Which hand the learner signs with. Saved as `gg-hand`; set on <html data-hand>
// before first paint (index.html) so photos are flipped from the start.
const KEY = 'gg-hand'

export const getHand = () => (document.documentElement.dataset.hand === 'left' ? 'left' : 'right')

export function useHand() {
  const [hand, setHand] = useState(getHand)
  const toggle = useCallback(() => {
    setHand((h) => {
      const next = h === 'left' ? 'right' : 'left'
      document.documentElement.dataset.hand = next
      localStorage.setItem(KEY, next)
      return next
    })
  }, [])
  return { hand, toggle }
}
