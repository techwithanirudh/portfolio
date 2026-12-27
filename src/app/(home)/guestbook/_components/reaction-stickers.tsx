'use client'

import { type RefObject, useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/reduced-motion'
import { cn } from '@/lib/utils'

const TILTS = [-9, 7, -3, 11, -6]

const countFormat = new Intl.NumberFormat('en', { notation: 'compact' })

/** A sticker on its way to a note, and where on the sheet it was peeled from */
export interface PeeledSticker {
  emoji: string
  from?: DOMRect
}

const press = (sticker: HTMLElement, from?: DOMRect) => {
  const to = sticker.getBoundingClientRect()
  const start = from
    ? `${from.x + from.width / 2 - to.x - to.width / 2}px ${from.y + from.height / 2 - to.y - to.height / 2}px`
    : '0 -10px'
  sticker.dataset.landing = ''
  const landing = sticker.animate(
    [
      {
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        scale: '1.1',
        translate: start,
      },
      { easing: 'ease-in', offset: 0.68, scale: '1.35', translate: '0 -5px' },
      { easing: 'ease-out', offset: 0.86, scale: '0.93', translate: '0 0' },
      { scale: '1', translate: '0 0' },
    ],
    from ? 420 : 260
  )
  landing.onfinish = () => {
    delete sticker.dataset.landing
  }
}

/** One sticker per emoji, a second behind it from two up, and the count */
export const ReactionStickers = ({
  count,
  emoji,
  isMine,
  peeled,
  seed,
}: {
  count: number
  emoji: string
  isMine: boolean
  /** The sticker to press on when it shows up here */
  peeled: RefObject<PeeledSticker | null>
  /** Picks the tilts, so a sticker looks the same on every visit */
  seed: number
}) => {
  const top = useRef<HTMLSpanElement>(null)
  const tilt = TILTS[seed % TILTS.length] ?? 0
  const side = tilt > 0 ? -1 : 1

  useLayoutEffect(() => {
    if (!(isMine && top.current) || peeled.current?.emoji !== emoji) {
      return
    }
    const { from } = peeled.current
    peeled.current = null
    if (!prefersReducedMotion()) {
      press(top.current, from)
    }
  }, [emoji, isMine, peeled])

  return (
    <span aria-hidden className='relative flex h-7.5 items-end'>
      <span className='relative grid size-7.5 place-items-center text-[1.375rem] leading-none'>
        {count > 1 ? (
          <span
            className='sticker absolute'
            style={{
              rotate: `${tilt + side * 14}deg`,
              translate: `${side * 4}px -2px`,
            }}
          >
            {emoji}
          </span>
        ) : null}
        <span className='relative' ref={top}>
          <span
            className={cn('block', isMine ? 'sticker-own' : 'sticker')}
            style={{ rotate: `${tilt}deg` }}
          >
            {emoji}
          </span>
        </span>
      </span>
      {count > 1 ? (
        <span
          className={cn(
            'sticker-text relative -ml-1 font-hand font-semibold text-[1.1875rem] leading-none',
            isMine ? 'text-[hsl(226_55%_45%)]' : 'text-[#222]'
          )}
        >
          {countFormat.format(count)}
        </span>
      ) : null}
    </span>
  )
}
