// The mark is a 2×2 grid with one cell lit: a letter found on the grid.
export function GridMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true" focusable="false" className="grid-mark">
      <rect x="0" y="0" width="10" height="10" fill="currentColor" />
      <rect x="12" y="0" width="10" height="10" className="grid-mark__lit" />
      <rect x="0" y="12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="12" y="12" width="10" height="10" fill="currentColor" />
    </svg>
  )
}

export default function WordMark() {
  return (
    <span className="wordmark">
      <GridMark />
      <span>Gesture Grid</span>
    </span>
  )
}
