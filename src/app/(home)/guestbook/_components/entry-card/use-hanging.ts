import { clamp } from 'motion/react'
import { type PointerEvent, useEffect, useRef } from 'react'
import { pop, tap } from '@/lib/audio/minimal'
import { playSound } from '@/lib/audio/preferences'
import { prefersReducedMotion } from '@/lib/reduced-motion'

const DRAG_SLOP_PX = 4
const CONTROLS = 'a, button, input, textarea, [data-slot="emoji-picker"]'

/** About half a second a swing, and it settles after two */
const STIFFNESS = 170
const DAMPING = 12
/** Degrees of lean per pixel per second */
const DRAG_LEAN = 0.006
const MAX_LEAN = 7
/** Seconds the drag speed is averaged over */
const SPEED_WINDOW = 0.05

// The last note picked up stays on top of the others
let topNote = 1

interface Point {
  x: number
  y: number
}

interface Grip {
  /** From the pin to where the note is held, with the note hanging straight */
  arm: Point
  cursor: Point
  from: Point
  /** Where the pin sits on the page when the note hasn't been moved */
  home: Point
  isMoving: boolean
  lastX: number
  /** 1 when held at the pin, 0 at the bottom edge, where it can't swing */
  leverage: number
  speed: number
}

const turn = ({ x, y }: Point, degrees: number): Point => {
  const angle = (degrees * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return { x: x * cos - y * sin, y: x * sin + y * cos }
}

/**
 * Lets a note be picked up and swing from its pin. A mouse can grab it
 * anywhere, a finger only by the pin, so swiping still scrolls the page
 */
export const useHanging = (lean: number) => {
  const body = useRef({ angle: lean, frame: 0, spin: 0, x: 0, y: 0 })
  const grip = useRef<Grip>(null)

  useEffect(() => () => cancelAnimationFrame(body.current.frame), [])

  const swing = (note: HTMLElement) => {
    const state = body.current
    const isStill = prefersReducedMotion()
    let last = performance.now()

    const step = (now: number) => {
      const seconds = clamp(1 / 240, 1 / 30, (now - last) / 1000)
      last = now
      const held = grip.current?.isMoving ? grip.current : null

      let target = lean
      if (held) {
        const speed = (held.cursor.x - held.lastX) / seconds
        held.speed +=
          (speed - held.speed) * (1 - Math.exp(-seconds / SPEED_WINDOW))
        held.lastX = held.cursor.x
        target =
          clamp(-MAX_LEAN, MAX_LEAN, held.speed * DRAG_LEAN) * held.leverage
      }
      if (!isStill) {
        state.spin +=
          ((target - state.angle) * STIFFNESS - state.spin * DAMPING) * seconds
        state.angle += state.spin * seconds
      }

      if (held) {
        // What was grabbed stays under the cursor, however far the note leans
        const arm = turn(held.arm, state.angle)
        state.x = held.cursor.x + window.scrollX - arm.x - held.home.x
        state.y = held.cursor.y + window.scrollY - arm.y - held.home.y
        note.style.translate = `${state.x}px ${state.y}px`
      } else if (
        isStill ||
        (Math.abs(state.angle - lean) < 0.02 && Math.abs(state.spin) < 0.2)
      ) {
        state.angle = lean
        state.spin = 0
        state.frame = 0
        note.style.rotate = ''
        return
      }
      note.style.rotate = `${state.angle}deg`
      state.frame = requestAnimationFrame(step)
    }

    if (!state.frame) {
      state.frame = requestAnimationFrame(step)
    }
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    const { currentTarget: note, target } = event
    // Presses inside the note's dialogs bubble here through React
    if (!(target instanceof Element && note.contains(target))) {
      return
    }
    const pin = note.querySelector('[data-pin]')
    const canGrab = event.pointerType === 'mouse' || pin?.contains(target)
    if (event.button !== 0 || !(canGrab && pin) || target.closest(CONTROLS)) {
      return
    }
    event.preventDefault()
    note.setPointerCapture(event.pointerId)
    const { angle, x, y } = body.current
    const box = pin.getBoundingClientRect()
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    const cursor = { x: event.clientX, y: event.clientY }
    const arm = turn({ x: cursor.x - at.x, y: cursor.y - at.y }, -angle)
    grip.current = {
      arm,
      cursor,
      from: cursor,
      home: { x: at.x + window.scrollX - x, y: at.y + window.scrollY - y },
      isMoving: false,
      lastX: cursor.x,
      leverage: clamp(0, 1, 1 - arm.y / note.offsetHeight),
      speed: 0,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const held = grip.current
    if (!held) {
      return
    }
    held.cursor = { x: event.clientX, y: event.clientY }
    if (held.isMoving) {
      return
    }
    const { cursor, from } = held
    if (Math.hypot(cursor.x - from.x, cursor.y - from.y) < DRAG_SLOP_PX) {
      return
    }
    const note = event.currentTarget
    held.isMoving = true
    held.lastX = cursor.x
    note.dataset.held = ''
    topNote += 1
    note.style.zIndex = String(topNote)
    playSound(tap)
    swing(note)
  }

  const onPointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (grip.current?.isMoving) {
      delete event.currentTarget.dataset.held
      playSound(pop)
    }
    grip.current = null
  }

  return {
    onPointerCancel: onPointerEnd,
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
  }
}
