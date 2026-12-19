// cspell:ignore mika
'use client'

import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useSteps } from './use-steps'

interface Line {
  /** The project's bot, which gets the tinted avatar and is seen composing */
  bot?: boolean
  name: string
  text: ReactNode
}

interface ChatProps {
  /** What the bot does before its line lands */
  composing?: 'speaking' | 'typing'
  lines: readonly Line[]
}

const PERSON_MS = 350
const COMPOSE_MS = 1300

const Composing = ({ kind }: { kind: 'speaking' | 'typing' }) => (
  <span className='flex h-5 items-center gap-[3px]'>
    {(kind === 'typing' ? [0, 1, 2] : [0, 1, 2, 3, 4, 5, 6]).map((index) => (
      <m.span
        animate={
          kind === 'typing'
            ? { opacity: [0.3, 1, 0.3] }
            : { scaleY: [0.3, 1, 0.45, 0.85, 0.3] }
        }
        className={cn(
          'rounded-full bg-primary',
          kind === 'typing' ? 'size-1.5' : 'h-4 w-[3px]'
        )}
        key={index}
        transition={{
          delay: index * 0.12,
          duration: 0.8,
          repeat: Number.POSITIVE_INFINITY,
        }}
      />
    ))}
  </span>
)

const Row = ({ children, line }: { children: ReactNode; line: Line }) => (
  <m.div
    animate={{ opacity: 1, y: 0 }}
    className='flex gap-2.5'
    initial={{ opacity: 0, y: 10 }}
    transition={{ damping: 22, stiffness: 380, type: 'spring' }}
  >
    <span
      className={cn(
        'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md font-semibold text-xs',
        line.bot
          ? 'bg-primary text-primary-foreground'
          : 'bg-foreground/10 text-foreground/70'
      )}
    >
      {line.name.charAt(0).toUpperCase()}
    </span>
    <div className='min-w-0 text-sm leading-5'>
      <p className='font-medium text-xs'>{line.name}</p>
      {children}
    </div>
  </m.div>
)

/** A chat window that slides over the cover and plays its lines in order */
const Chat = ({ composing = 'typing', lines }: ChatProps) => {
  // A bot's line takes two steps: composing, then sent
  const beats = lines.flatMap((line) =>
    line.bot
      ? [
          { line, sent: false },
          { line, sent: true },
        ]
      : [{ line, sent: true }]
  )
  const delays = beats.map(({ line, sent }) =>
    line.bot && sent ? COMPOSE_MS : PERSON_MS
  )
  const shown = beats.slice(0, useSteps(delays))

  return (
    <m.div
      animate={{ opacity: 1, y: 0 }}
      className='absolute inset-x-4 bottom-4 flex min-h-28 flex-col gap-2.5 rounded-xl border bg-popover p-3.5 text-popover-foreground shadow-2xl sm:right-auto sm:w-80'
      initial={{ opacity: 0, y: 24 }}
      transition={{ damping: 24, stiffness: 300, type: 'spring' }}
    >
      {lines.map((line) => {
        const latest = shown.findLast((beat) => beat.line === line)
        return latest ? (
          <Row key={line.name} line={line}>
            {latest.sent ? (
              <p className='text-muted-foreground'>{line.text}</p>
            ) : (
              <Composing kind={composing} />
            )}
          </Row>
        ) : null
      })}
    </m.div>
  )
}

const GORKIE: Line[] = [
  { name: 'twa', text: 'gorkie, can you print hello world in your sandbox?' },
  { bot: true, name: 'gorkie', text: 'Done! I printed "hello world".' },
]

export const GorkieAct = () => <Chat lines={GORKIE} />

// He answers to "ai", and it's a plain text match
const ZENIX: Line[] = [
  {
    name: 'mika',
    text: (
      <>
        w<mark className='rounded-sm bg-primary/25 text-foreground'>ai</mark>t
        for me
      </>
    ),
  },
  { bot: true, name: 'Zenix', text: 'someone said ai?' },
]

export const ZenixAct = () => <Chat lines={ZENIX} />

const MEETING: Line[] = [
  { name: 'Host', text: 'Who just joined the call?' },
  { bot: true, name: 'Speaking Bot', text: 'Me. I can talk, by the way.' },
]

export const MeetingAct = () => <Chat composing='speaking' lines={MEETING} />
