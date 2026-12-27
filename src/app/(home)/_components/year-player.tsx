'use client'

import type { SoundDefinition } from '@web-kits/audio'
import { useEffect, useRef, useState } from 'react'
import type { Activity } from '@/components/features/contributions'
import { IconSwap, IconSwapItem } from '@/components/icon-swap'
import { Icons } from '@/components/icons/icons'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { playSound } from '@/lib/audio/preferences'
import { formatMonth } from '@/lib/format-date'

const LOWEST_HZ = 220
// Two octaves and a bit of a major pentatonic, where any two notes sound fine
const SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]
const WEEK_MS = 150
const HOP_PX = 5
const UNPLAYED_OPACITY = '0.3'

const NOTES = SEMITONES.map(
  (semitone): SoundDefinition => ({
    layers: [
      {
        envelope: { attack: 0.002, decay: 0.45, release: 0.15, sustain: 0 },
        gain: 0.11,
        source: { frequency: LOWEST_HZ * 2 ** (semitone / 12), type: 'sine' },
      },
      {
        envelope: { attack: 0, decay: 0.12, release: 0.04, sustain: 0 },
        gain: 0.03,
        source: {
          frequency: LOWEST_HZ * 4 * 2 ** (semitone / 12),
          type: 'sine',
        },
      },
    ],
  })
)

const countOf = (day: SVGRectElement) => Number(day.dataset.count)

const hop = (day: Element) => {
  day.animate(
    [
      { transform: 'none' },
      { transform: `translateY(-${HOP_PX}px)` },
      { transform: 'none' },
    ],
    { duration: 320, easing: 'ease-out' }
  )
}

const playWeek = (days: SVGRectElement[], busiest: number) => {
  const active = days.filter((day) => countOf(day) > 0)
  if (active.length === 0) {
    return
  }
  // Logged, or one huge day would squash the rest of the year together
  const height =
    Math.log1p(Math.max(...active.map(countOf))) / Math.log1p(busiest)
  const note = NOTES[Math.round(height * (NOTES.length - 1))]
  if (note) {
    // Pressing play asks for this sound, even with the site's own sounds muted
    playSound(note, undefined, { evenIfMuted: true })
  }
  for (const day of active) {
    hop(day)
  }
}

/** Phones show part of the year, so the graph scrolls along with the music */
const follow = (day: SVGRectElement) => {
  const calendar = day.closest('svg')?.parentElement
  if (calendar && calendar.scrollWidth > calendar.clientWidth) {
    calendar.scrollLeft = day.x.baseVal.value - calendar.clientWidth / 2
  }
}

interface Progress {
  count: number
  date: string
}

/**
 * The graph's total with a play button. Playing goes through the year a week at a
 * time: busier weeks sound higher, the squares light up and the total counts along
 */
export function YearPlayer({ contributions }: { contributions: Activity[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState<Progress | null>(null)
  const reducedMotion = useReducedMotion()
  const total = contributions.reduce((sum, { count }) => sum + count, 0)

  useEffect(() => {
    const days = [
      ...(ref.current
        ?.closest('[role="figure"]')
        ?.querySelectorAll<SVGRectElement>('rect[data-week]') ?? []),
    ]
    if (!playing || days.length === 0) {
      return
    }
    const busiest = Math.max(...days.map(countOf), 1)
    const weeks = Map.groupBy(days, (day) => Number(day.dataset.week))
    let week = 0
    let count = 0

    for (const day of days) {
      day.style.opacity = UNPLAYED_OPACITY
    }

    const timer = setInterval(() => {
      const current = weeks.get(week)
      const last = current?.at(-1)
      if (!(current && last)) {
        setPlaying(false)
        return
      }
      week += 1
      count += current.reduce((sum, day) => sum + countOf(day), 0)
      for (const day of current) {
        day.style.opacity = ''
      }
      playWeek(current, busiest)
      follow(last)
      setProgress({ count, date: last.dataset.date ?? '' })
    }, WEEK_MS)

    return () => {
      clearInterval(timer)
      setProgress(null)
      for (const day of days) {
        day.style.opacity = ''
      }
    }
  }, [playing])

  const label = playing ? 'Stop' : 'Play my year as music'

  return (
    <div className='flex min-w-0 items-center gap-3' ref={ref}>
      {/* Every sound on the site stays off with reduced motion */}
      {!reducedMotion && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label={label}
                className='rounded-full'
                data-sound='off'
                onClick={() => setPlaying(!playing)}
                size='icon-sm'
                variant='outline'
              />
            }
          >
            <IconSwap>
              <IconSwapItem
                className='inline-flex'
                key={playing ? 'stop' : 'play'}
              >
                {playing ? (
                  <Icons.square className='size-3.5 fill-current' />
                ) : (
                  <Icons.play className='size-3.5 fill-current' />
                )}
              </IconSwapItem>
            </IconSwap>
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      )}
      <p className='whitespace-normal text-muted-foreground tabular-nums'>
        {progress
          ? `${progress.count.toLocaleString('en')} contributions by ${formatMonth(progress.date)}`
          : `${total.toLocaleString('en')} contributions in the past 365 days.`}
      </p>
    </div>
  )
}
