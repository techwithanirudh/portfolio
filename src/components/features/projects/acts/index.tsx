'use client'

import dynamic from 'next/dynamic'
import { type ComponentType, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { MEDIA } from '@/lib/media'

/** What a project's cover does while its card has the visitor's attention */
const acts: Partial<Record<string, ComponentType>> = {
  coolify_tweaks: dynamic(() => import('./coolify'), { ssr: false }),
  depensa: dynamic(() => import('./depensa'), { ssr: false }),
  discord_ai_bot: dynamic(() => import('./chats').then((m) => m.ZenixAct), {
    ssr: false,
  }),
  mastra_slack_agent_template: dynamic(
    () => import('./chats').then((m) => m.GorkieAct),
    { ssr: false }
  ),
  speaking_meeting_bot: dynamic(
    () => import('./chats').then((m) => m.MeetingAct),
    { ssr: false }
  ),
}

/**
 * Hover or focus starts an act. Touch screens have neither, so there a card
 * plays while it passes the middle of the screen
 */
function useCardAttention() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const card = ref.current?.closest('a')
    if (!card) {
      return
    }
    if (window.matchMedia(MEDIA.coarsePointer).matches) {
      const observer = new IntersectionObserver(
        ([entry]) => setActive(entry?.isIntersecting ?? false),
        { rootMargin: '-45% 0px -45% 0px' }
      )
      observer.observe(card)
      return () => observer.disconnect()
    }

    const start = () => setActive(true)
    const stop = () => setActive(false)
    const onFocus = () => setActive(card.matches(':focus-visible'))
    card.addEventListener('pointerenter', start)
    card.addEventListener('pointerleave', stop)
    card.addEventListener('focus', onFocus)
    card.addEventListener('blur', stop)
    return () => {
      card.removeEventListener('pointerenter', start)
      card.removeEventListener('pointerleave', stop)
      card.removeEventListener('focus', onFocus)
      card.removeEventListener('blur', stop)
    }
  }, [])

  return { active, ref }
}

const Stage = ({ Act }: { Act: ComponentType }) => {
  const { active, ref } = useCardAttention()
  return (
    <div
      aria-hidden
      className='pointer-events-none absolute inset-0 select-none overflow-hidden rounded-[inherit]'
      ref={ref}
    >
      {active && <Act />}
    </div>
  )
}

/** Sits on top of a project's cover, inside the card's link */
export const CoverAct = ({ slug }: { slug: string }) => {
  const reducedMotion = useReducedMotion()
  const Act = acts[slug]
  return Act && !reducedMotion ? <Stage Act={Act} /> : null
}
