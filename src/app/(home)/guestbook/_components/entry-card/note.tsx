'use client'

import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useRef,
} from 'react'
import { pop, tap } from '@/lib/audio/minimal'
import { playSound } from '@/lib/audio/preferences'
import { cn } from '@/lib/utils'

const PAPERS = [
  'bg-[#fffdf5] dark:bg-[#24231f]',
  'bg-[#eef2fd] dark:bg-[#1e2230]',
  'bg-[#fdf3e7] dark:bg-[#2a241d]',
  'bg-[#f0f6ee] dark:bg-[#1f2620]',
]
const TILTS = [-1.6, 1.2, -0.7, 1.9, -1.1, 0.6, 1.5]
const DRAG_SLOP_PX = 4
const CONTROLS = 'a, button, input, textarea, [data-slot="emoji-picker"]'

// The last note picked up stays on top of the others
let topNote = 1

interface Drag {
  fromX: number
  fromY: number
  moved: boolean
}

/**
 * A paper note pinned to the wall. A mouse can grab it anywhere, a finger only
 * by the pin, so swiping over the notes still scrolls the page
 */
export const Note = ({
  children,
  ref,
  seed,
}: {
  children: ReactNode
  ref: Ref<HTMLDivElement>
  /** Picks its paper and tilt, so a note looks the same on every visit */
  seed: number
}) => {
  const drag = useRef<Drag>(null)
  const place = useRef({ x: 0, y: 0 })

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const { currentTarget: note, target } = event
    // Presses inside the note's dialogs bubble here through React
    if (!(target instanceof Element && note.contains(target))) {
      return
    }
    const pin = target.closest('[data-pin]')
    const canGrab = event.pointerType === 'mouse' || pin
    if (event.button !== 0 || !canGrab || target.closest(CONTROLS)) {
      return
    }
    event.preventDefault()
    note.setPointerCapture(event.pointerId)
    drag.current = {
      fromX: event.clientX - place.current.x,
      fromY: event.clientY - place.current.y,
      moved: false,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const grip = drag.current
    if (!grip) {
      return
    }
    const x = event.clientX - grip.fromX
    const y = event.clientY - grip.fromY
    const note = event.currentTarget
    if (!grip.moved) {
      const distance = Math.hypot(x - place.current.x, y - place.current.y)
      if (distance < DRAG_SLOP_PX) {
        return
      }
      grip.moved = true
      note.dataset.held = ''
      topNote += 1
      note.style.zIndex = String(topNote)
      playSound(tap)
    }
    place.current = { x, y }
    note.style.translate = `${x}px ${y}px`
  }

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.moved) {
      delete event.currentTarget.dataset.held
      playSound(pop)
    }
    drag.current = null
  }

  return (
    <div
      className={cn(
        'relative grid pointer-fine:cursor-grab grid-cols-[minmax(0,1fr)] gap-3 rounded-sm p-5 pt-8 shadow-[0_1px_2px_rgb(0_0_0/0.08),0_6px_16px_-6px_rgb(0_0_0/0.18)] outline outline-black/5 transition-[rotate,scale,box-shadow] duration-300 ease-out-strong [rotate:var(--tilt)] data-held:scale-104 pointer-fine:data-held:cursor-grabbing data-held:shadow-2xl dark:outline-white/10 has-[textarea]:[rotate:0deg] data-held:[rotate:0deg]',
        PAPERS[seed % PAPERS.length]
      )}
      onPointerCancel={onPointerEnd}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      ref={ref}
      style={{ '--tilt': `${TILTS[seed % TILTS.length]}deg` } as CSSProperties}
    >
      {/* The pin is 12px to look at and 44px to grab */}
      <span
        aria-hidden
        className='absolute top-2.5 left-1/2 size-3 -translate-x-1/2 touch-none rounded-full bg-primary shadow-[inset_-1px_-2px_2px_rgb(0_0_0/0.3),0_3px_3px_rgb(0_0_0/0.25)] after:absolute after:-inset-4'
        data-pin=''
      />
      {children}
    </div>
  )
}
