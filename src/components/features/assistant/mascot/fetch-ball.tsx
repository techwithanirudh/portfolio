'use client'

import {
  clamp,
  m,
  mix,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from 'motion/react'
import { usePathname } from 'next/navigation'
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { useMediaQuery } from 'usehooks-ts'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { pop } from '@/lib/audio/minimal'
import { playSound } from '@/lib/audio/preferences'
import { useAssistantContext } from '../context'
import { usePageSimba } from './presence'
import { useMascot } from './provider'
import { lookAtToy } from './use-look'

const SIZE = 24
/** Just below the 56px header */
const TOP = 68
/** From the bottom of the window to where the ball sits in the trigger's hair */
const HEAD_FROM_BOTTOM = 121
/** From the window's edge, where it rolls, in to the middle of his head */
const HEAD_FROM_EDGE = 28
/** The last stretch of the page, where it leaves the edge for his head */
const CATCH_FROM = 0.9
const CATCH_ARC = 26
const CAUGHT_AT = 0.995
/** Scrolling back this far lets him catch it again */
const REARM_AT = 0.85
/** Shorter pages than this many screens have nothing to roll past */
const MIN_SCREENS = 1.6
const WATCH_MS = 900
const DRAG_SLOP = 4

const SPRING = { damping: 19, mass: 0.6, stiffness: 120 }

const maxScroll = () =>
  document.documentElement.scrollHeight - window.innerHeight

const catchProgress = (progress: number) =>
  clamp(0, 1, (progress - CATCH_FROM) / (1 - CATCH_FROM))

/**
 * A tennis ball that rolls down the edge of the window as the page scrolls and
 * ends up on Simba's head at the bottom. Dragging it scrolls, clicking squeaks.
 * It only doubles the scrollbar, so it stays out of the accessibility tree
 */
export function FetchBall() {
  const { open } = useAssistantContext()
  const pageSimba = usePageSimba()
  const reducedMotion = useReducedMotion()
  const roomy = useMediaQuery('(min-width: 64rem) and (pointer: fine)')

  if (open || pageSimba || reducedMotion || !roomy) {
    return null
  }
  return <RollingBall />
}

function RollingBall() {
  const mascot = useMascot()
  const pathname = usePathname()
  const [screen, setScreen] = useState({ height: 0, scrolls: false })
  const [caught, setCaught] = useState(false)
  const [squeaks, setSqueaks] = useState(0)
  const scroll = useMotionValue(0)
  const progress = useSpring(scroll, SPRING)
  const ballRef = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ grabbedAt: number; moved: boolean; y: number }>(null)
  const watchTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const travel = Math.max(screen.height - HEAD_FROM_BOTTOM - TOP, 1)
  const y = useTransform(() => {
    const at = progress.get()
    const arc = Math.sin(catchProgress(at) * Math.PI) * CATCH_ARC
    return TOP + at * travel - arc
  })
  const x = useTransform(() =>
    mix(0, -HEAD_FROM_EDGE, catchProgress(progress.get()))
  )
  // It rolls against the edge without slipping, so a turn is one circumference
  const rotate = useTransform(
    () => (-progress.get() * travel * 360) / (Math.PI * SIZE)
  )

  useEffect(() => {
    const onScroll = () => {
      const max = maxScroll()
      scroll.set(max > 0 ? clamp(0, 1, window.scrollY / max) : 0)
    }
    const measure = () => {
      const { innerHeight } = window
      setScreen({
        height: innerHeight,
        scrolls: maxScroll() > innerHeight * (MIN_SCREENS - 1),
      })
      onScroll()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
    }
  }, [scroll])

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page starts a new game
  useEffect(() => {
    setCaught(false)
  }, [pathname])

  useEffect(
    () => () => {
      clearTimeout(watchTimer.current)
      lookAtToy(null)
    },
    []
  )

  useMotionValueEvent(progress, 'change', (at) => {
    if (!screen.scrolls) {
      return
    }
    const box = ballRef.current?.getBoundingClientRect()
    if (box) {
      lookAtToy({ x: box.left + SIZE / 2, y: box.top + SIZE / 2 })
    }
    clearTimeout(watchTimer.current)
    watchTimer.current = setTimeout(() => lookAtToy(null), WATCH_MS)

    if (at >= CAUGHT_AT && !caught) {
      setCaught(true)
      mascot?.play('Celebrate', { interrupt: true })
    } else if (at < REARM_AT && caught) {
      setCaught(false)
    }
  })

  if (!(mascot && screen.scrolls)) {
    return null
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) {
      return
    }
    // Keeps focus, and any selected text, where it is
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      grabbedAt: event.clientY - y.get(),
      moved: false,
      y: event.clientY,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const grip = drag.current
    if (!grip) {
      return
    }
    grip.moved ||= Math.abs(event.clientY - grip.y) > DRAG_SLOP
    if (grip.moved) {
      const at = (event.clientY - grip.grabbedAt - TOP) / travel
      window.scrollTo({
        behavior: 'instant',
        top: clamp(0, 1, at) * maxScroll(),
      })
    }
  }

  const onPointerUp = () => {
    const grip = drag.current
    drag.current = null
    if (grip && !grip.moved) {
      playSound(pop, { jitter: { detune: 120 } })
      setSqueaks((count) => count + 1)
      mascot.play('Flower', { interrupt: true })
    }
  }

  return (
    <m.button
      aria-hidden
      className='fixed top-0 right-0.5 z-46 cursor-grab touch-none active:cursor-grabbing print:hidden'
      data-fetch-ball=''
      data-sound='off'
      onPointerCancel={() => {
        drag.current = null
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      ref={ballRef}
      style={{ height: SIZE, width: SIZE, x, y }}
      tabIndex={-1}
      type='button'
    >
      <span
        className='fetch-ball block size-full'
        data-caught={caught || undefined}
        data-squeaked={squeaks > 0 || undefined}
        key={squeaks}
      >
        <m.span className='block size-full' style={{ rotate }}>
          <TennisBall />
        </m.span>
      </span>
    </m.button>
  )
}

const TennisBall = () => (
  <svg className='size-full' viewBox='0 0 24 24'>
    <circle
      cx='12'
      cy='12'
      fill='#d3e04a'
      r='11.25'
      stroke='#8d9a24'
      strokeWidth='1'
    />
    <path
      d='M5 6.5C6.6 4.4 8.8 3 11.4 2.8'
      fill='none'
      stroke='#f2f8a0'
      strokeLinecap='round'
      strokeWidth='1.6'
    />
    <path
      d='M3.2 4.9c4.7 2.7 4.7 11.5 0 14.2M20.8 4.9c-4.7 2.7-4.7 11.5 0 14.2'
      fill='none'
      stroke='#fdfdf2'
      strokeLinecap='round'
      strokeWidth='1.7'
    />
  </svg>
)
