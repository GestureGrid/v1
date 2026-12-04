import { useCallback, useSyncExternalStore } from 'react'

// Sound on/off, saved as `gg-sound`. Covers the spoken letters and the answer sounds.
const KEY = 'gg-sound'
let muted = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === 'off'
const listeners = new Set()

export const isMuted = () => muted

export function setMuted(next) {
  muted = next
  localStorage.setItem(KEY, next ? 'off' : 'on')
  if (next && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  listeners.forEach((l) => l())
}

export function useSound() {
  const value = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    isMuted,
  )
  const toggle = useCallback(() => setMuted(!isMuted()), [])
  return { muted: value, toggle }
}

// Answer sounds, made with the Web Audio API so there are no audio files to load.
let ctx = null
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(ac, { freq, to, start, dur, type = 'sine', gain = 0.2 }) {
  const t0 = ac.currentTime + start
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(ac.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

// Bright two-note chime, rising.
export function playCorrect() {
  if (muted) return
  const ac = audio()
  if (!ac) return
  tone(ac, { freq: 880, start: 0, dur: 0.16 })
  tone(ac, { freq: 1318.5, start: 0.1, dur: 0.32 })
}

// Short low buzz, falling.
export function playWrong() {
  if (muted) return
  const ac = audio()
  if (!ac) return
  tone(ac, { freq: 220, to: 150, start: 0, dur: 0.28, type: 'triangle', gain: 0.25 })
  tone(ac, { freq: 233, to: 155, start: 0, dur: 0.28, type: 'square', gain: 0.04 })
}
