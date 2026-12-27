'use client'

import { type ReactNode, useLayoutEffect, useRef } from 'react'
import { Icons } from '@/components/icons/icons'
import { packColumns } from '@/lib/pack-columns'
import { cn } from '@/lib/utils'
import type { GuestbookEntryItem } from '@/types/guestbook'
import { GuestbookEntryCard } from './entry-card'
import { type Place, pinUp, shuffle } from './pin-up'

const EntriesNotice = ({ children }: { children: ReactNode }) => (
  <div className='flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 text-center'>
    <Icons.mail className='size-6 text-muted-foreground' />
    <p className='text-muted-foreground text-sm'>{children}</p>
  </div>
)

const NOTE_GAP_PX = 32
/** Past this a column's gaps look loose, so it ends early instead */
const MAX_SLACK_PX = 16

const notesOn = (wall: HTMLElement) =>
  [...wall.children].filter((note) => note instanceof HTMLElement)

/** Rows are 1px tall, so a note starts and ends on the pixel it needs to */
const hang = (
  notes: HTMLElement[],
  columns: ReturnType<typeof packColumns>
) => {
  for (const [column, { items, slack }] of columns.entries()) {
    const gap = NOTE_GAP_PX + Math.min(Math.round(slack), MAX_SLACK_PX)
    let top = 1
    for (const item of items) {
      const note = notes[item]
      if (note) {
        const span = note.offsetHeight + NOTE_GAP_PX
        note.style.gridArea = `${top} / ${column + 1} / span ${span} / auto`
        top += note.offsetHeight + gap
      }
    }
  }
}

/**
 * Hangs the notes in columns with even gaps that end close together. A note
 * keeps its column while it's edited, and moves only when entries come or go
 */
const useWall = (entries: GuestbookEntryItem[]) => {
  const wall = useRef<HTMLDivElement>(null)
  const places = useRef<Map<number, Place>>(null)

  useLayoutEffect(() => {
    const grid = wall.current
    if (!grid) {
      return
    }
    const notes = notesOn(grid)
    let columns: ReturnType<typeof packColumns> = []

    const layOut = () => {
      const count = Number(getComputedStyle(grid).getPropertyValue('--columns'))
      if (columns.length !== count) {
        const heights = notes.map((note) => note.offsetHeight + NOTE_GAP_PX)
        columns = packColumns(heights, count)
      }
      grid.dataset.packed = ''
      hang(notes, columns)
      places.current = new Map(
        entries.map(({ id }, index) => [
          id,
          {
            x: notes[index]?.offsetLeft ?? 0,
            y: notes[index]?.offsetTop ?? 0,
          },
        ])
      )
    }

    const before = places.current
    layOut()
    if (before) {
      for (const [index, note] of notes.entries()) {
        const id = entries[index]?.id ?? 0
        const from = before.get(id)
        const to = places.current?.get(id)
        if (from && to) {
          shuffle(note, from, to)
        } else {
          pinUp(note)
        }
      }
    }

    const observer = new ResizeObserver(layOut)
    for (const note of notes) {
      observer.observe(note)
    }
    return () => observer.disconnect()
  }, [entries])

  return wall
}

/** The page's reveal, one column after another */
const fadeIn =
  'motion-safe:*:animate-[reveal-in_450ms_cubic-bezier(0.2,0.7,0.2,1)_backwards] [&>:nth-child(3n)]:[animation-delay:120ms] [&>:nth-child(3n+2)]:[animation-delay:60ms]'

interface GuestbookEntriesProps {
  currentUserId: string | null
  entries: GuestbookEntryItem[]
  isAdmin: boolean
}

export const GuestbookEntries = ({
  currentUserId,
  entries,
  isAdmin,
}: GuestbookEntriesProps) => {
  const wall = useWall(entries)

  if (entries.length === 0) {
    return (
      <EntriesNotice>
        No entries yet. Sign the guestbook to leave the first one.
      </EntriesNotice>
    )
  }

  return (
    <div
      className={cn(
        'grid flex-1 grid-cols-[repeat(var(--columns),minmax(0,1fr))] content-start items-start gap-x-7 gap-y-8 bg-dashed p-6 [--columns:1] data-packed:auto-rows-[1px] data-packed:gap-y-0 data-packed:pb-2 sm:p-10 sm:data-packed:pb-4 sm:[--columns:2] lg:[--columns:3] xl:[--columns:4]',
        fadeIn
      )}
      ref={wall}
    >
      {entries.map((entry) => (
        <GuestbookEntryCard
          currentUserId={currentUserId}
          entry={entry}
          isAdmin={isAdmin}
          key={entry.id}
        />
      ))}
    </div>
  )
}

/** Blank at first, since the notes fade in. The text only shows on a slow load */
export const GuestbookEntriesLoading = () => (
  <p
    className='flex flex-1 animate-delayed-show items-center justify-center text-muted-foreground text-sm [animation-delay:1s]'
    role='status'
  >
    Loading entries…
  </p>
)

export const GuestbookEntriesError = () => (
  <EntriesNotice>
    Couldn't load the entries right now. Refresh the page in a bit.
  </EntriesNotice>
)
