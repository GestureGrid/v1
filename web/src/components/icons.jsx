// One small icon set, 1.75px stroke on a 20px box, drawn here so every glyph matches.
const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
}

export const CheckIcon = (p) => (
  <svg {...base} {...p}><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
)
export const CrossIcon = (p) => (
  <svg {...base} {...p}><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" /></svg>
)
export const PauseIcon = (p) => (
  <svg {...base} {...p}><path d="M7.5 5v10M12.5 5v10" /></svg>
)
export const PlayIcon = (p) => (
  <svg {...base} {...p}><path d="M7 4.8v10.4l8-5.2z" /></svg>
)
export const EyeIcon = (p) => (
  <svg {...base} {...p}><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z" /><circle cx="10" cy="10" r="2.25" /></svg>
)
export const EyeOffIcon = (p) => (
  <svg {...base} {...p}><path d="M3 3l14 14M8.3 4.7A8.6 8.6 0 0 1 10 4.5c5 0 8 5.5 8 5.5a14 14 0 0 1-2.4 3M5.2 6.3A14 14 0 0 0 2 10s3 5.5 8 5.5a8 8 0 0 0 3.6-.9" /></svg>
)
export const BulbIcon = (p) => (
  <svg {...base} {...p}><path d="M7.5 15.5h5M8 18h4M10 2.5a5 5 0 0 0-3 9c.6.5 1 1.2 1 2v.5h4V13.5c0-.8.4-1.5 1-2a5 5 0 0 0-3-9z" /></svg>
)
export const SunIcon = (p) => (
  <svg {...base} {...p}><circle cx="10" cy="10" r="3.25" /><path d="M10 2.5v1.75M10 15.75v1.75M2.5 10h1.75M15.75 10h1.75M4.7 4.7l1.25 1.25M14.05 14.05l1.25 1.25M4.7 15.3l1.25-1.25M14.05 5.95l1.25-1.25" /></svg>
)
export const MoonIcon = (p) => (
  <svg {...base} {...p}><path d="M16.5 12.2A6.75 6.75 0 017.8 3.5a6.75 6.75 0 108.7 8.7z" /></svg>
)
export const SoundOnIcon = (p) => (
  <svg {...base} {...p}><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" /><path d="M13.5 7.5a3.5 3.5 0 010 5M15.5 5a7 7 0 010 10" /></svg>
)
export const SoundOffIcon = (p) => (
  <svg {...base} {...p}><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" /><path d="M13.5 8l4 4M17.5 8l-4 4" /></svg>
)
