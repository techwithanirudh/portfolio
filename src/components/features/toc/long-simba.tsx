'use client'

import { clamp, useMotionValueEvent, useSpring } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { RIG_DEFS } from '@/components/features/assistant/mascot/rig-art'
import { scopeIds } from '@/components/features/assistant/mascot/scope-ids'
import { useLook } from '@/components/features/assistant/mascot/use-look'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

/** Screen px per unit of Simba's artwork */
const SCALE = 0.38
const VIEW = { height: 180, width: 120, x: -60, y: -76 }

const FUR_TILE = 32
/** Units of fur drawn; he never stretches past the height of a tall screen */
const FUR_TILES = 90
/** How far the fur tucks in behind his chest at the far end */
const FUR_TUCK = 16

const SPRING = { damping: 14, mass: 0.9, stiffness: 150 }
const SURPRISED_AT_PX_PER_S = 420
const SURPRISED_MS = 500
const BLINK_EVERY_MS = 4200
const BLINK_MS = 130

const heads = {
  happy: { href: 'moreHappyHead', transform: 'translate(0 -29) scale(.98)' },
  rest: { href: 'restHead', transform: 'translate(-2 -25) scale(.96)' },
  surprised: { href: 'surprisedHead', transform: 'translate(0 -27)' },
} as const

// One band of his belly: the tufts down both sides, then shade and shine
const FUR = `<linearGradient id="longFur"><stop stop-color="#d6bb95"/><stop stop-color="#f1e2c6" offset=".2"/><stop stop-color="#fffbed" offset=".5"/><stop stop-color="#f3e6cd" offset=".8"/><stop stop-color="#c9ab86" offset="1"/></linearGradient><g id="longFurTile" stroke-linecap="round" stroke-linejoin="round"><path d="M-30-1-35 12l3-1-5 13 4-1-2 11h70l-2-11 4 1-5-13 3 1-5-13z" fill="url(#longFur)"/><path d="M-30-1-35 12l3-1-5 13 4-1-3 9M30-1 35 12l-3-1 5 13-4-1 3 9" fill="none" stroke="#bba07b" stroke-width="1"/><path d="M-22 2q-4 9-1 17M-9 10q-3 8 1 16M6 1q3 9-1 17M19 9q4 8 1 17" fill="none" stroke="#ddc29b" stroke-width="1.3"/><path d="M-16-2q-3 10 0 17M-1 6q2 9-1 17M13-1q4 9 1 18M26 2q3 8 1 15" fill="none" stroke="#fffdee" stroke-width="2"/></g>`

const tiles = Array.from({ length: FUR_TILES }, (_, index) => index * FUR_TILE)

/**
 * Simba with his head parked at the top and his paws `stretch` px further down,
 * and as much dog in between as that takes
 */
export default function LongSimba({
  happy,
  stretch,
}: {
  happy: boolean
  stretch: number
}) {
  const ref = useRef<SVGSVGElement>(null)
  const pawsRef = useRef<SVGGElement>(null)
  const bellyRef = useRef<SVGSVGElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const reducedMotion = useReducedMotion()
  const [surprised, setSurprised] = useState(false)
  const length = useSpring(0, SPRING)
  const prefix = `long${useId().replaceAll(/[^\w-]/g, '')}-`
  const defs = useMemo(() => scopeIds(RIG_DEFS + FUR, prefix), [prefix])
  useLook(ref)

  useEffect(() => {
    if (reducedMotion) {
      length.jump(stretch)
    } else {
      length.set(stretch)
    }
  }, [length, reducedMotion, stretch])

  useMotionValueEvent(length, 'change', (px) => {
    // The overshoot on the way back up squashes him instead of going negative
    const units = Math.max(px, -14) / SCALE
    // A jump reads as a huge speed, with no later change to straighten his head
    const speed = reducedMotion ? 0 : length.getVelocity()
    pawsRef.current?.setAttribute('transform', `translate(0 ${units})`)
    bellyRef.current?.setAttribute('height', `${Math.max(units + FUR_TUCK, 0)}`)
    headRef.current?.setAttribute(
      'transform',
      `rotate(${clamp(-7, 7, speed / 90)})`
    )
    if (Math.abs(speed) > SURPRISED_AT_PX_PER_S) {
      setSurprised(true)
    }
  })

  useEffect(() => {
    if (!surprised) {
      return
    }
    const timer = setTimeout(() => setSurprised(false), SURPRISED_MS)
    return () => clearTimeout(timer)
  }, [surprised])

  useEffect(() => {
    const svg = ref.current
    if (!svg || reducedMotion) {
      return
    }
    let open: ReturnType<typeof setTimeout> | undefined
    const blink = setInterval(() => {
      svg.style.setProperty('--lid', '17px')
      open = setTimeout(() => svg.style.setProperty('--lid', '0px'), BLINK_MS)
    }, BLINK_EVERY_MS)
    return () => {
      clearInterval(blink)
      clearTimeout(open)
    }
  }, [reducedMotion])

  let mood: keyof typeof heads = happy ? 'happy' : 'rest'
  if (surprised) {
    mood = 'surprised'
  }
  const head = heads[mood]

  return (
    <svg
      aria-hidden
      className='simba-rig block'
      height={VIEW.height * SCALE}
      overflow='visible'
      ref={ref}
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      width={VIEW.width * SCALE}
    >
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static artwork bundled with the site */}
      <defs dangerouslySetInnerHTML={{ __html: defs }} />
      <svg height={FUR_TUCK} ref={bellyRef} width={80} x={-40} y={0}>
        {tiles.map((y) => (
          <use
            href={`#${prefix}longFurTile`}
            key={y}
            transform={`translate(40 ${y})`}
          />
        ))}
      </svg>
      <g ref={pawsRef}>
        <use href={`#${prefix}sit`} />
        {/* Hides the straight edge his head normally sits over */}
        <use href={`#${prefix}chest`} transform='translate(0 -13) scale(1.1)' />
      </g>
      <use href={`#${prefix}chest`} />
      <g ref={headRef}>
        <g className='simba-look'>
          <use href={`#${prefix}${head.href}`} transform={head.transform} />
        </g>
      </g>
    </svg>
  )
}
