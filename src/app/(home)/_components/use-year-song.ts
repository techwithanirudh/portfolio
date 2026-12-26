import type { SoundDefinition } from '@web-kits/audio'
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { Activity } from '@/components/features/contributions'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import {
  playSound,
  toggleSound,
  useSoundEnabled,
} from '@/lib/audio/preferences'

const LOWEST_HZ = 220
// Two octaves and a bit of a major pentatonic, where any two notes sound fine
const SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26]
const WEEK_MS = 150
const HOP_PX = 5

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

const hop = (days: Iterable<Element>) => {
  for (const day of days) {
    day.animate(
      [
        { transform: 'none' },
        { transform: `translateY(-${HOP_PX}px)` },
        { transform: 'none' },
      ],
      { duration: 320, easing: 'ease-out' }
    )
  }
}

/**
 * Plays the contribution graph: once through, a week at a time, and then by
 * hand as the pointer crosses the days. Busier days are higher, days off rest
 */
export function useYearSong(contributions: Activity[]) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const reducedMotion = useReducedMotion()
  const soundEnabled = useSoundEnabled()
  const busiest = useMemo(
    () => Math.max(...contributions.map(({ count }) => count), 1),
    [contributions]
  )

  const playCount = useCallback(
    (count: number) => {
      // Logged, or one huge day would squash the rest of the year together
      const height = Math.log1p(count) / Math.log1p(busiest)
      const note = NOTES[Math.round(height * (NOTES.length - 1))]
      if (count > 0 && note) {
        playSound(note)
      }
    },
    [busiest]
  )

  useEffect(() => {
    if (!on) {
      return
    }
    let week = 0
    const timer = setInterval(() => {
      const days = ref.current?.querySelectorAll<SVGRectElement>(
        `rect[data-week="${week}"]`
      )
      if (!days?.length) {
        clearInterval(timer)
        return
      }
      week += 1
      const active = [...days].filter((day) => day.dataset.count !== '0')
      playCount(
        Math.max(0, ...active.map(({ dataset }) => Number(dataset.count)))
      )
      hop(active)
      // Phones show part of the year, so the graph keeps up with the music
      for (const day of days) {
        const calendar = day.closest('svg')?.parentElement
        if (calendar && calendar.scrollWidth > calendar.clientWidth) {
          calendar.scrollLeft = day.x.baseVal.value - calendar.clientWidth / 2
        }
      }
    }, WEEK_MS)
    return () => clearInterval(timer)
  }, [on, playCount])

  return {
    on,
    onPointerOver: ({ target }: PointerEvent) => {
      const day =
        on && target instanceof Element
          ? target.closest('rect[data-week]')
          : null
      if (day instanceof SVGRectElement) {
        playCount(Number(day.dataset.count))
        hop([day])
      }
    },
    ref,
    // Every sound on the site stays off with reduced motion
    supported: !reducedMotion,
    toggle: () => {
      // Asking for the song counts as asking for sound
      if (!(on || soundEnabled)) {
        toggleSound()
      }
      setOn(!on)
    },
  }
}
