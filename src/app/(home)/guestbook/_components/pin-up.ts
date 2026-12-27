import { prefersReducedMotion } from '@/lib/reduced-motion'

const FLIGHT_MS = 700
const PIN_MS = 180
const SHUFFLE_MS = 500
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'

export interface Place {
  x: number
  y: number
}

// The sheet a posted entry was written on, until its note reaches the wall
let written: HTMLElement | null = null

export const tearOff = (sheet: HTMLElement | null) => {
  written = sheet
}

/** Flies a new note from the pad it was written on to its place, then pins it */
export const pinUp = (note: HTMLElement) => {
  const sheet = written
  written = null
  if (!sheet?.isConnected) {
    return
  }
  if (prefersReducedMotion()) {
    note.scrollIntoView({ block: 'nearest' })
    return
  }
  const from = sheet.getBoundingClientRect()
  const to = note.getBoundingClientRect()
  note.style.zIndex = '30'
  // It flies in, so it skips the fade the wall loads with
  note.style.animation = 'none'
  const flight = note.animate(
    [
      {
        rotate: '0deg',
        scale: String(from.width / note.offsetWidth),
        translate: `${from.left - to.left}px ${from.top - to.top}px`,
      },
      { offset: 0.4, rotate: '-3deg', scale: '1.05' },
      { translate: '0 0' },
    ],
    { duration: FLIGHT_MS, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' }
  )
  flight.onfinish = () => {
    note.style.zIndex = ''
  }
  note.querySelector('[data-pin]')?.animate(
    [
      { opacity: 0, scale: '1.8', translate: '0 -18px' },
      { offset: 0.5, opacity: 1 },
      { opacity: 1, scale: '1', translate: '0 0' },
    ],
    {
      delay: FLIGHT_MS - PIN_MS / 3,
      duration: PIN_MS,
      easing: 'ease-in',
      fill: 'backwards',
    }
  )
  note.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}

/** Slides a note over from where it hung before the wall was rearranged */
export const shuffle = (note: HTMLElement, from: Place, to: Place) => {
  if (prefersReducedMotion() || (from.x === to.x && from.y === to.y)) {
    return
  }
  note.animate(
    { translate: [`${from.x - to.x}px ${from.y - to.y}px`, '0px 0px'] },
    // On top of where the visitor may have dragged it
    { composite: 'add', duration: SHUFFLE_MS, easing: EASE_OUT }
  )
}
