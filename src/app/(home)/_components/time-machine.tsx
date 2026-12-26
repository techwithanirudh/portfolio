'use client'

import {
  type AnimationPlaybackControls,
  animate,
  clamp,
  type MotionValue,
  m,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react'
import Image from 'next/image'
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { tap } from '@/lib/audio/minimal'
import { playSound } from '@/lib/audio/preferences'
import { prefersReducedMotion } from '@/lib/reduced-motion'

const V1_YEAR = 2024
/** How far to drag for the whole page to be 2024 */
const PULL_PX = 180
/** The ticks travel less than the pointer, so they never run out */
const STRIP_PX = 120
const CLICK_SLOP_PX = 4
/** A plain click opens this much of the past, enough to show what dragging does */
const PEEK = 0.3
const TICK_PX = 9
const TICKS = Array.from({ length: 48 }, (_, index) => index)
const HOLD_KEYS = new Set([' ', 'Enter', 'ArrowRight'])

interface Origin {
  x: number
  y: number
}

/**
 * A dial that opens the home page onto the 2024 version of this site for as
 * long as it's held
 */
export function TimeMachine() {
  /** How far the dial is turned, from -1 to 1. Either way goes back */
  const turn = useMotionValue(0)
  const progress = useTransform(turn, Math.abs)
  const [origin, setOrigin] = useState<Origin | null>(null)
  // Loads the screenshots once someone reaches for the dial
  const [armed, setArmed] = useState(false)
  const start = useRef<number | null>(null)
  const moved = useRef(false)
  const running = useRef<AnimationPlaybackControls>(undefined)
  const strip = useTransform(turn, (at) => at * STRIP_PX)

  useEffect(() => () => running.current?.stop(), [])

  const open = (dial: Element) => {
    running.current?.stop()
    const box = dial.getBoundingClientRect()
    setOrigin({ x: box.x + box.width / 2, y: box.y + box.height / 2 })
    setArmed(true)
  }

  const moveTo = (target: number, then?: () => void) => {
    running.current?.stop()
    if (prefersReducedMotion()) {
      turn.set(target)
      then?.()
      return
    }
    running.current = animate(turn, target, {
      damping: 26,
      onComplete: then,
      stiffness: target > 0 ? 70 : 170,
      type: 'spring',
    })
  }

  const release = () => moveTo(0, () => setOrigin(null))

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) {
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = event.clientX
    moved.current = false
    open(event.currentTarget)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (start.current === null) {
      return
    }
    const pulled = event.clientX - start.current
    moved.current ||= Math.abs(pulled) > CLICK_SLOP_PX
    if (moved.current) {
      turn.set(clamp(-1, 1, pulled / PULL_PX))
    }
  }

  const onPointerEnd = () => {
    if (start.current === null) {
      return
    }
    start.current = null
    if (moved.current) {
      release()
    } else {
      moveTo(PEEK, release)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!HOLD_KEYS.has(event.key)) {
      return
    }
    event.preventDefault()
    if (!event.repeat) {
      open(event.currentTarget)
      moveTo(1)
    }
  }

  return (
    <>
      <button
        aria-label={`Drag to ${V1_YEAR}, or hold Enter, to see this site back then`}
        className='group/dial relative flex h-10 w-36 cursor-grab touch-pan-y select-none items-center justify-center overflow-hidden rounded-lg border bg-background/60 active:cursor-grabbing'
        data-sound='off'
        onBlur={() => origin && start.current === null && release()}
        onFocus={() => setArmed(true)}
        onKeyDown={onKeyDown}
        onKeyUp={(event) => HOLD_KEYS.has(event.key) && release()}
        // A mouse press would leave the dial focused, and the next key pressed
        // anywhere would then draw a focus ring that stays
        onMouseDown={(event) => event.preventDefault()}
        onPointerCancel={onPointerEnd}
        onPointerDown={onPointerDown}
        onPointerEnter={() => setArmed(true)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        type='button'
      >
        <m.span
          aria-hidden
          className='absolute inset-y-0 flex items-end text-foreground/25 transition-colors group-hover/dial:text-foreground/45'
          style={{ x: strip }}
        >
          {TICKS.map((tick) => (
            <span
              className='border-current border-l'
              key={tick}
              style={{ height: tick % 5 === 0 ? 10 : 5, width: TICK_PX }}
            />
          ))}
        </m.span>
        <span className='relative mb-1.5 font-medium text-muted-foreground text-xs transition-colors group-hover/dial:text-foreground'>
          drag to {V1_YEAR}
        </span>
      </button>
      {armed &&
        createPortal(
          <Past origin={origin} progress={progress} />,
          document.body
        )}
    </>
  )
}

const Past = ({
  origin,
  progress,
}: {
  origin: Origin | null
  progress: MotionValue<number>
}) => {
  const [year, setYear] = useState(() => new Date().getFullYear())
  const { x, y } = origin ?? { x: 0, y: 0 }
  const clipPath = useTransform(
    progress,
    (at) => `circle(${at * 150}vmax at ${x}px ${y}px)`
  )

  useMotionValueEvent(progress, 'change', (at) => {
    const now = new Date().getFullYear()
    const next = Math.round(now - clamp(0, 1, at) * (now - V1_YEAR))
    if (next !== year) {
      setYear(next)
      playSound(tap)
    }
  })

  return (
    <div
      aria-hidden
      className='pointer-events-none fixed inset-0 z-100'
      hidden={!origin}
    >
      <m.div className='absolute inset-0 bg-white' style={{ clipPath }}>
        <Image
          alt=''
          className='object-cover object-top max-sm:hidden'
          fill
          loading='eager'
          sizes='100vw'
          src='/images/v1/desktop.webp'
        />
        <Image
          alt=''
          className='object-cover object-top sm:hidden'
          fill
          loading='eager'
          sizes='100vw'
          src='/images/v1/phone.webp'
        />
      </m.div>
      <span
        className='absolute -translate-x-1/2 rounded-full bg-black px-3.5 py-1.5 font-semibold text-sm text-white tabular-nums shadow-xl'
        style={{ left: x, top: y - 68 }}
      >
        {year}
      </span>
    </div>
  )
}
