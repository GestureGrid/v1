import { isMuted } from './sound'

// Says a letter aloud through the speakers with the browser's built-in voice.
// "A" alone is often read as the word "a" ("uh"), so it is spelled the way it sounds.
const SAY = { A: 'ay' }

export function speakLetter(letter) {
  if (!letter || typeof window === 'undefined' || !('speechSynthesis' in window) || isMuted()) return
  const synth = window.speechSynthesis
  synth.cancel() // drop anything still queued, so only the newest letter is heard
  const u = new SpeechSynthesisUtterance(SAY[letter] || letter)
  u.lang = 'en-US'
  u.rate = 0.9
  synth.speak(u)
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
}
