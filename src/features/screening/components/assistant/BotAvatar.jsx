import { cn } from '@/shared/lib/cn'

const line = { fill: 'none', strokeWidth: 4, strokeLinecap: 'round' }

function Mouth({ mood }) {
  if (mood === 'talking')
    return (
      <ellipse
        cx="100"
        cy="103"
        rx="9"
        ry="6"
        className="box-fill origin-center animate-bot-talk fill-white"
      />
    )
  if (mood === 'thinking') return <circle cx="108" cy="104" r="4" className="fill-white" />
  if (mood === 'concerned')
    return <path d="M90 106 q5 -4 10 0 t10 0" className="stroke-white" {...line} />
  if (mood === 'sleepy') return <path d="M93 104 h14" className="stroke-white" {...line} />
  return <path d="M87 99 q13 12 26 0" className="stroke-white" {...line} />
}

function Eyes({ mood }) {
  if (mood === 'sleepy')
    return (
      <g className="stroke-white" {...line}>
        <path d="M74 84 q8 6 16 0" />
        <path d="M110 84 q8 6 16 0" />
      </g>
    )
  return (
    // Outer group moves the gaze, inner group blinks: two transforms that must not overwrite each other.
    <g
      className={cn(
        'transition-transform duration-500 ease-out',
        mood === 'thinking' && 'translate-x-1 -translate-y-1.5',
      )}
    >
      <g className="box-fill origin-center animate-bot-blink">
        <ellipse cx="82" cy="84" rx="8" ry="10" className="fill-white" />
        <ellipse cx="118" cy="84" rx="8" ry="10" className="fill-white" />
        <circle cx="85" cy="80" r="2.5" className="fill-brand-200" />
        <circle cx="121" cy="80" r="2.5" className="fill-brand-200" />
      </g>
    </g>
  )
}

/**
 * The assistant's mascot: a round robot nurse. `mood` is one of
 * happy · talking · thinking · concerned · sleepy. Decorative only; state is announced elsewhere.
 */
export default function BotAvatar({ mood = 'happy', wave = false, still = false, className }) {
  const thinking = mood === 'thinking'
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={cn('overflow-visible', className)}>
      <ellipse
        cx="100"
        cy="192"
        rx="46"
        ry="6"
        className={cn(
          'box-fill origin-center fill-brand-200/70',
          still ? 'hidden' : 'animate-bot-shadow',
        )}
      />
      <g className={still ? undefined : 'animate-bot-float'}>
        {/* Arms */}
        <rect
          x="44"
          y="136"
          width="18"
          height="32"
          rx="9"
          className="fill-brand-100"
          transform="rotate(18 53 140)"
        />
        <g className={cn('box-fill origin-top', wave && 'animate-bot-wave')}>
          <rect
            x="138"
            y="136"
            width="18"
            height="32"
            rx="9"
            className="fill-brand-100"
            transform="rotate(-18 147 140)"
          />
        </g>
        {/* Body with a first-aid badge */}
        <rect
          x="60"
          y="128"
          width="80"
          height="50"
          rx="22"
          className="fill-white stroke-brand-200"
          strokeWidth="3"
        />
        <rect x="89" y="142" width="22" height="22" rx="6" className="fill-red-500" />
        <path d="M100 147 v12 M94 153 h12" className="stroke-white" {...line} strokeWidth="3.5" />
        {/* Antenna: glows amber while thinking */}
        <path d="M100 38 V20" className="stroke-brand-200" {...line} />
        {thinking && (
          <circle
            cx="100"
            cy="14"
            r="12"
            className="box-fill origin-center animate-bot-glow fill-amber-300/60"
          />
        )}
        <circle
          cx="100"
          cy="14"
          r="7"
          className={cn(
            'transition-colors duration-300',
            thinking ? 'fill-amber-400' : 'fill-brand-500',
          )}
        />
        {/* Ear pods */}
        <rect x="30" y="72" width="16" height="34" rx="8" className="fill-brand-100" />
        <rect x="154" y="72" width="16" height="34" rx="8" className="fill-brand-100" />
        {/* Head and face screen */}
        <rect
          x="40"
          y="36"
          width="120"
          height="100"
          rx="42"
          className="fill-white stroke-brand-200"
          strokeWidth="3"
        />
        <rect x="56" y="54" width="88" height="66" rx="28" className="fill-brand-600" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        <ellipse cx="68" cy="102" rx="7" ry="4" className="fill-pink-300/80" />
        <ellipse cx="132" cy="102" rx="7" ry="4" className="fill-pink-300/80" />
        {mood === 'concerned' && (
          <g className="stroke-white" {...line} strokeWidth="3">
            <path d="M72 70 l14 -5" />
            <path d="M128 70 l-14 -5" />
          </g>
        )}
      </g>
      {/* Thought bubbles rising from the head */}
      {thinking && (
        <g className="fill-brand-200">
          <circle cx="152" cy="36" r="4" className="box-fill origin-center animate-bot-think" />
          <circle
            cx="166"
            cy="22"
            r="6"
            className="box-fill origin-center animate-bot-think anim-delay-200"
          />
          <circle
            cx="184"
            cy="8"
            r="8"
            className="box-fill origin-center animate-bot-think anim-delay-400"
          />
        </g>
      )}
      {mood === 'sleepy' && (
        <text x="160" y="34" className="animate-bot-float fill-brand-500 text-2xl font-bold">
          z
        </text>
      )}
    </svg>
  )
}
