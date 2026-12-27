'use client'

import type { CSSProperties, ReactNode, Ref } from 'react'
import { cn } from '@/lib/utils'
import { INK, Paper } from '../paper'
import { useHanging } from './use-hanging'

const LEANS = [-1.6, 1.2, -0.7, 1.9, -1.1, 0.6, 1.5]

/** A paper note hanging from a pin on the wall */
export const Note = ({
  children,
  ref,
  seed,
}: {
  children: ReactNode
  ref: Ref<HTMLDivElement>
  /** Picks its paper and lean, so a note looks the same on every visit */
  seed: number
}) => {
  const lean = LEANS[seed % LEANS.length] ?? 0
  const hanging = useHanging(lean)

  return (
    <div
      className={cn(
        'group/note relative isolate grid origin-[var(--pin)_16px] pointer-fine:cursor-grab grid-cols-[minmax(0,1fr)] gap-4 px-5 pt-9 transition-[scale] duration-200 ease-out-strong [--pin:calc(50%-var(--lean)*10px)] [rotate:calc(var(--lean)*1deg)] has-data-landing:z-10 data-held:scale-103 pointer-fine:data-held:cursor-grabbing has-[textarea]:[rotate:0deg] data-held:[will-change:rotate,translate]',
        INK
      )}
      {...hanging}
      ref={ref}
      style={{ '--lean': lean } as CSSProperties}
    >
      <Paper seed={seed} />
      {children}
      {/* Off center, so the note leans. 14px to look at and 44px to grab */}
      <span
        aria-hidden
        className='absolute top-[9px] left-(--pin) size-3.5 -translate-x-1/2 touch-none rounded-full bg-[color-mix(in_oklab,var(--color-primary)_74%,black)] shadow-[0_1px_1px_rgb(0_0_0/0.3),2px_5px_4px_rgb(0_0_0/0.26)] after:absolute after:-inset-[15px]'
        data-pin=''
      >
        <span className='absolute top-px right-[3px] bottom-[3px] left-px rounded-full bg-[radial-gradient(circle_at_34%_30%,color-mix(in_oklab,var(--color-primary)_45%,white)_0_12%,var(--color-primary)_42%)] shadow-[1px_1px_1px_rgb(0_0_0/0.3)]' />
      </span>
    </div>
  )
}
