export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

// Hands cut out of the original photos onto transparent backgrounds
// (tools/cutout_hands.py), so they sit cleanly on any colour, light or dark.
// The original photos stay in /images as the source.
export const imageFor = (letter) => `/hands/${letter}.png`

// Three hints per letter, revealed one at a time.
export const SIGN_HINTS = {
  A: ['Make a fist with your thumb on the side', 'All fingers closed, thumb resting on side', 'Palm facing forward'],
  B: ['All fingers straight up, thumb across palm', 'Four fingers up, thumb folded over palm', 'Palm faces forward'],
  C: ['Form a C shape with your hand', 'Curve fingers like holding a cup', 'Thumb and fingers make a curved C shape'],
  D: ['Index finger up, others in fist', 'Point with index, thumb on middle finger', "Looks like you're pointing"],
  E: ['All fingers curled in, thumb over fingers', 'Fingers bent like gripping a ball', 'Palm faces you'],
  F: ['Thumb and index finger touch, others up', 'OK sign but with middle finger up', 'Thumb and index make circle'],
  G: ['Index finger pointing, thumb up', 'Like pointing a gun', 'Index finger extended, others in fist'],
  H: ['Index and middle finger together pointing', 'Two fingers extended like peace sign', 'Fingers together, pointing sideways'],
  I: ['Pinky finger up, others in fist', 'Like little finger promise', 'Pinky extended, thumb over other fingers'],
  J: ['I sign but draw a J in air', 'Pinky extended, move hand in J shape', 'Make letter J motion with pinky'],
  K: ['Index and middle up, thumb between', 'Peace sign with thumb in middle', 'Two fingers up, thumb between them'],
  L: ['Index and thumb extended at right angle', 'Like an L shape', 'Thumb and index form 90 degree angle'],
  M: ['Thumb under three fingers', 'Fingers curved over thumb', 'Like holding something small'],
  N: ['Thumb under two fingers', 'Middle and index over thumb', 'Similar to M but with two fingers'],
  O: ['Fingers curved to touch thumb', 'Make an O shape', 'All fingertips touching thumb'],
  P: ['Index and thumb make circle, others up', 'Like OK sign but pointing down', 'Thumb and index circle, three fingers up'],
  Q: ['Thumb and index make circle, pointing down', 'Like P but pointing down', 'OK sign pointing downward'],
  R: ['Index and middle finger crossed', 'Fingers crossed for luck', 'Cross index over middle finger'],
  S: ['Fist with thumb across fingers', 'Like holding a ball', 'Closed fist, thumb on top'],
  T: ['Thumb between index and middle', 'Fist with thumb peeking through', 'Thumb tucked between fingers'],
  U: ['Index and middle finger up together', 'Peace sign pointing up', 'Two fingers extended, close together'],
  V: ['Index and middle finger spread apart', 'Peace sign with fingers spread', 'V for victory sign'],
  W: ['Index, middle, ring finger up, spread', 'Three fingers up making W shape', 'Thumb and pinky touching'],
  X: ['Index finger bent, others in fist', 'Like pointing but finger bent', 'Hook index finger'],
  Y: ['Thumb and pinky extended', 'Rock and roll sign', 'Thumb and little finger out'],
  Z: ['Index finger draws Z in air', 'Trace Z shape with index', 'Point and move in Z pattern'],
}

export function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
