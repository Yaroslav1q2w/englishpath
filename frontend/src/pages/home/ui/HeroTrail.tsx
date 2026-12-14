const TRAIL =
  'M-700 500C-400 460-260 540 60 560S640 590 730 430S800 170 990 140s300 60 520-20s420-60 700-40'

export function HeroTrail() {
  return (
    <svg
      viewBox="0 0 1440 640"
      className="absolute top-0 left-1/2 -z-10 w-360 -translate-x-1/2 animate-reveal-trail overflow-visible max-lg:hidden"
      fill="none"
      aria-hidden
    >
      <path d={TRAIL} strokeWidth="104" className="stroke-secondary" />
      <path
        d={TRAIL}
        strokeWidth="3"
        strokeDasharray="14 16"
        strokeLinecap="round"
        className="stroke-card"
      />
    </svg>
  )
}
