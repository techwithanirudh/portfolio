'use client'

import { animate, clamp, m } from 'motion/react'
import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { Icons } from '@/components/icons/icons'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { type Point, traceStrokes } from '@/lib/trace-strokes'

const WIDTH = 120
const HEIGHT = 54
/** Wide enough to uncover the whole line, narrow enough to miss its neighbors */
const NIB_PX = 9
/** Signature pixels per second */
const PEN_SPEED = 750
const MIN_SECONDS = 0.9
const MAX_SECONDS = 2.6
/** The lifted pen crosses gaps this much faster than it writes */
const LIFT_SPEED = 3

interface Ink {
  height: number
  /** Blank space after the ink, which the note takes back */
  right: number
  strokes: Point[][]
  width: number
}

const readInk = (image: HTMLImageElement): Ink | null => {
  const { naturalHeight: height, naturalWidth: width } = image
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!(context && width && height)) {
    return null
  }
  context.drawImage(image, 0, 0)
  const strokes = traceStrokes(context.getImageData(0, 0, width, height))
  if (strokes.length === 0) {
    return null
  }
  const right = width - Math.max(...strokes.flat().map(({ x }) => x))
  return { height, right, strokes, width }
}

const toPath = (stroke: Point[]) =>
  `M${stroke.map(({ x, y }) => `${x} ${y}`).join('L')}`

/**
 * Writes the signature stroke by stroke. The strokes are a mask over the saved
 * image, so what ends up on the note is the ink itself
 */
const Writing = ({
  ink,
  onDone,
  src,
}: {
  ink: Ink
  onDone: () => void
  src: string
}) => {
  const maskId = useId()
  const mask = useRef<SVGMaskElement>(null)
  const pen = useRef<SVGGElement>(null)

  useEffect(() => {
    const paths = [...(mask.current?.querySelectorAll('path') ?? [])]
    let clock = 0
    let penUp: DOMPoint | undefined
    const timeline = paths.map((path) => {
      const length = path.getTotalLength()
      const from = path.getPointAtLength(0)
      const lift = penUp
        ? Math.hypot(from.x - penUp.x, from.y - penUp.y) / LIFT_SPEED
        : 0
      penUp = path.getPointAtLength(length)
      const start = clock + lift
      clock = start + length
      path.style.strokeDasharray = `${length} ${length + NIB_PX}`
      return { from, length, path, start }
    })

    const penAt = (at: number): Point | undefined => {
      const next = timeline.findIndex(({ start }) => start > at)
      const current = timeline.at(next === -1 ? -1 : Math.max(next - 1, 0))
      if (!current) {
        return
      }
      const { length, path, start } = current
      const tip = path.getPointAtLength(clamp(0, length, at - start))
      const upcoming = next > 0 ? timeline[next] : undefined
      const end = start + length
      if (!upcoming || at <= end) {
        return tip
      }
      // Between strokes the pen glides to where the next one starts
      const glided = (at - end) / (upcoming.start - end)
      return {
        x: tip.x + (upcoming.from.x - tip.x) * glided,
        y: tip.y + (upcoming.from.y - tip.y) * glided,
      }
    }

    const drawTo = (at: number) => {
      for (const { length, path, start } of timeline) {
        path.style.visibility = at >= start ? 'visible' : 'hidden'
        path.style.strokeDashoffset = String(
          length - clamp(0, length, at - start)
        )
      }
      const tip = penAt(at)
      if (tip) {
        pen.current?.setAttribute('transform', `translate(${tip.x} ${tip.y})`)
      }
    }

    drawTo(0)
    const running = animate(0, clock, {
      duration: clamp(MIN_SECONDS, MAX_SECONDS, clock / PEN_SPEED),
      ease: [0.45, 0.1, 0.4, 1],
      onComplete: onDone,
      onUpdate: drawTo,
    })
    return () => running.stop()
  }, [onDone])

  // The pencil's 24px drawing, at the 16px the site's icons use
  const pencil = (16 * ink.width) / WIDTH

  return (
    <svg
      aria-hidden
      className='absolute inset-0 size-full overflow-visible'
      viewBox={`0 0 ${ink.width} ${ink.height}`}
    >
      <mask id={maskId} maskUnits='userSpaceOnUse' ref={mask}>
        {ink.strokes.map((stroke) => {
          const path = toPath(stroke)
          return (
            <path
              d={path}
              fill='none'
              key={path}
              stroke='white'
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={NIB_PX}
              visibility='hidden'
            />
          )
        })}
      </mask>
      <image
        height={ink.height}
        href={src}
        mask={`url(#${maskId})`}
        width={ink.width}
      />
      <g className='text-muted-foreground' ref={pen}>
        <Icons.pencil height={pencil} width={pencil} y={-pencil} />
      </g>
    </svg>
  )
}

/** Signs itself when it comes into view, along the strokes it was written with */
export const Signature = ({ name, src }: { name: string; src: string }) => {
  const reducedMotion = useReducedMotion()
  const image = useRef<HTMLImageElement>(null)
  const [isSeen, setIsSeen] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [ink, setInk] = useState<Ink | null>(null)
  const [isSigned, setIsSigned] = useState(false)
  const [isMissing, setIsMissing] = useState(false)

  useEffect(() => {
    // It can load or fail before React is listening
    if (image.current?.complete) {
      const hasFailed = image.current.naturalWidth === 0
      setIsLoaded(!hasFailed)
      setIsMissing(hasFailed)
    }
  }, [])

  useEffect(() => {
    if (!(isLoaded && image.current)) {
      return
    }
    try {
      const read = readInk(image.current)
      setInk(read)
      setIsSigned(!read)
    } catch {
      // A browser that won't let the pixels be read still shows the signature
      setIsSigned(true)
    }
  }, [isLoaded])

  const isBlank = !(reducedMotion || isSigned)

  if (isMissing) {
    return null
  }

  return (
    <m.div
      className='ink relative -mt-3 -mb-1 -ml-5 h-[54px] w-[120px] shrink-0'
      onViewportEnter={() => setIsSeen(true)}
      style={{ x: ink ? (ink.right * WIDTH) / ink.width : 0 }}
      viewport={{ amount: 0.8, once: true }}
    >
      <Image
        alt={`Signature by ${name}`}
        className='h-[54px] w-[120px] object-contain data-blank:opacity-0'
        crossOrigin='anonymous'
        data-blank={isBlank ? '' : undefined}
        draggable={false}
        height={HEIGHT}
        onError={() => setIsMissing(true)}
        onLoad={() => setIsLoaded(true)}
        ref={image}
        src={src}
        unoptimized
        width={WIDTH}
      />
      {isBlank && isSeen && ink ? (
        <Writing ink={ink} onDone={() => setIsSigned(true)} src={src} />
      ) : null}
    </m.div>
  )
}
