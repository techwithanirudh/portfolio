'use client'

import type { CSSProperties, ReactNode, Ref } from 'react'
import { Paper } from '../paper'
import { useHanging } from './use-hanging'

const LEANS = [-1.6, 1.2, -0.7, 1.9, -1.1, 0.6, 1.5]

/** A paper note taped to the wall */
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
      className='on-paper group/note relative isolate grid origin-[var(--pin)_16px] pointer-fine:cursor-grab grid-cols-[minmax(0,1fr)] gap-4 px-5 pt-9 transition-[scale] duration-200 ease-out-strong [--pin:calc(50%-var(--lean)*10px)] [rotate:calc(var(--lean)*1deg)] has-data-landing:z-10 data-held:scale-103 pointer-fine:data-held:cursor-grabbing has-[textarea]:[rotate:0deg] data-held:[will-change:rotate,translate]'
      {...hanging}
      ref={ref}
      style={{ '--lean': lean } as CSSProperties}
    >
      <Paper seed={seed} />
      {children}
      {/* Off center, so the note leans. This is the point it swings from */}
      <span
        aria-hidden
        className='absolute top-[9px] left-(--pin) size-3.5 -translate-x-1/2 touch-none drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]'
        data-pin=''
      >
        <span className='tape absolute -top-[18px] left-1/2 h-6 w-[calc(82px+var(--lean)*5px)] -translate-x-1/2 [rotate:calc(var(--lean)*-2.2deg)]' />
        {/* A strip is too thin for a finger, so this is what it grabs */}
        <span className='-translate-1/2 absolute top-1/2 left-1/2 h-11 w-20' />
      </span>
    </div>
  )
}
