'use client'

import { useTheme } from 'next-themes'
import {
  type ChangeEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { BlurImage } from '@/components/blur-image'
import { hardware } from '@/constants/portfolio/uses'
import { useChangeTheme } from '@/hooks/use-change-theme'
import { keyClack } from '@/lib/audio/minimal'
import { playSound } from '@/lib/audio/preferences'
import { cn } from '@/lib/utils'
import {
  type Box,
  boxStyle,
  findKey,
  GEAR,
  KEYBOARD,
  LIGHTS,
  NOTE,
  SCREENS,
} from './desk-map'

const KEY_DOWN_MS = 110
const MAX_NOTE = 60

const PHOTO = {
  height: 2234,
  sizes: '(min-width: 1400px) 1400px, (min-width: 704px) 100vw, 704px',
  src: '/images/uses/setup.png',
  width: 5709,
} as const

const Spot = ({
  box,
  children,
  label,
  onClick,
  works,
}: {
  box: Box
  children: ReactNode
  label: string
  onClick?: () => void
  /** Does something when pressed, so its dot stands out */
  works?: boolean
}) => {
  // Names near the top of the photo open downwards
  const below = box.y < 120
  return (
    <button
      aria-label={label}
      className='group/spot absolute touch-manipulation rounded-lg outline-none hover:z-20 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-white'
      data-sound={works ? 'off' : undefined}
      onClick={onClick}
      style={boxStyle(box)}
      type='button'
    >
      <span
        className={cn(
          '-translate-1/2 absolute top-1/2 left-1/2 size-2.5 rounded-full ring-4 transition-[scale,opacity] duration-200 group-hover/spot:scale-150',
          works
            ? 'bg-primary ring-primary/35'
            : 'bg-white opacity-80 shadow ring-black/20'
        )}
      />
      <span
        className={cn(
          'pointer-events-none absolute left-1/2 w-max max-w-52 -translate-x-1/2 rounded-lg bg-black/85 px-2.5 py-1.5 text-left text-white text-xs opacity-0 transition-[opacity,translate] duration-200 ease-out-strong group-hover/spot:translate-y-0 group-hover/spot:opacity-100 group-focus-visible/spot:translate-y-0 group-focus-visible/spot:opacity-100',
          below
            ? 'top-[calc(50%+1rem)] -translate-y-1'
            : 'bottom-[calc(50%+1rem)] translate-y-1'
        )}
      >
        {children}
      </span>
    </button>
  )
}

/** The note on the monitor, and the keys that go down as it's typed into */
function useTyping() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [note, setNote] = useState('')
  const [pressed, setPressed] = useState<Box>()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const press = (key: string) => {
    playSound(keyClack, { jitter: { detune: 180, volume: 0.25 } })
    setPressed(findKey(key))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPressed(undefined), KEY_DOWN_MS)
  }

  return {
    inputProps: {
      // Not onKeyDown, since phone keyboards don't say which key it was
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value
        press(next.length < note.length ? 'Backspace' : next.slice(-1))
        setNote(next)
      },
      ref: inputRef,
      value: note,
    },
    onEnter: () => {
      press('Enter')
      setNote('')
    },
    pressed,
    startTyping: () => inputRef.current?.focus({ preventScroll: true }),
  }
}

const Screens = () => {
  const id = `desk-screens-${useId().replaceAll(/[^\w-]/g, '')}`
  return (
    <>
      <svg aria-hidden className='absolute size-0'>
        <clipPath clipPathUnits='objectBoundingBox' id={id}>
          {SCREENS.map((points) => (
            <polygon key={points} points={points} />
          ))}
        </clipPath>
      </svg>
      <div
        aria-hidden
        className='absolute inset-0 hidden dark:block'
        style={{ clipPath: `url(#${id})` }}
      >
        <BlurImage
          {...PHOTO}
          alt=''
          blur={false}
          className='size-full'
          imageClassName='size-full brightness-90'
          loading='eager'
        />
      </div>
      <div
        aria-hidden
        className='absolute inset-0 hidden bg-[radial-gradient(40%_60%_at_48%_45%,rgb(170_195_255/0.28),transparent),radial-gradient(22%_40%_at_22%_68%,rgb(170_195_255/0.22),transparent),radial-gradient(16%_32%_at_73%_72%,rgb(170_195_255/0.2),transparent)] mix-blend-screen dark:block'
      />
    </>
  )
}

/** My desk, where hovering names the gear, the lights are the theme and the keyboard types */
export function Desk() {
  const { resolvedTheme } = useTheme()
  const changeTheme = useChangeTheme()
  const { inputProps, onEnter, pressed, startTyping } = useTyping()
  const scrollRef = useRef<HTMLDivElement>(null)

  // On a phone the photo is wider than the screen, so it opens on the middle
  useEffect(() => {
    const scroller = scrollRef.current
    if (scroller) {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2
    }
  }, [])

  return (
    <figure>
      <div
        className='no-scrollbar overflow-x-auto overflow-y-hidden border-border border-b border-dashed'
        ref={scrollRef}
      >
        <div className='relative min-w-[44rem]'>
          <BlurImage
            {...PHOTO}
            alt='My desk setup in 2025'
            className='w-full'
            imageClassName='h-auto w-full dark:brightness-[0.3] dark:saturate-75'
            loading='eager'
          />
          <Screens />

          {GEAR.map(({ box, name }) => {
            const item = hardware.find((entry) => entry.name === name)
            return (
              <Spot
                box={box}
                key={name}
                label={item ? `${name}: ${item.description}` : name}
              >
                <span className='block font-medium'>{name}</span>
                <span className='block text-white/70'>{item?.description}</span>
              </Spot>
            )
          })}

          <form
            className='absolute z-10 flex rotate-[-1.2deg] flex-col overflow-hidden rounded-[0.35em] bg-white text-[clamp(0.5rem,1.15vw,1rem)] text-neutral-900 shadow-xl ring-1 ring-black/10'
            onSubmit={(event) => {
              event.preventDefault()
              onEnter()
            }}
            style={boxStyle(NOTE)}
          >
            <span
              aria-hidden
              className='flex items-center gap-[0.35em] bg-neutral-100 px-[0.6em] py-[0.4em]'
            >
              <span className='size-[0.55em] rounded-full bg-[#ff5f57]' />
              <span className='size-[0.55em] rounded-full bg-[#febc2e]' />
              <span className='size-[0.55em] rounded-full bg-[#28c840]' />
            </span>
            <input
              aria-label="Type on my desk's keyboard"
              autoComplete='off'
              className='w-full min-w-0 flex-1 bg-transparent px-[0.8em] caret-primary outline-none placeholder:text-neutral-400'
              enterKeyHint='done'
              maxLength={MAX_NOTE}
              placeholder='type something…'
              spellCheck={false}
              type='text'
              {...inputProps}
            />
          </form>

          <Spot
            box={KEYBOARD}
            label='Logitech MX Mechanical Mini: press to type on it'
            onClick={startTyping}
            works
          >
            <span className='block font-medium'>
              Logitech MX Mechanical Mini
            </span>
            <span className='block text-white/70'>Click and start typing</span>
          </Spot>
          {pressed && (
            <span
              aria-hidden
              className='pointer-events-none absolute z-10 translate-y-px rounded-[2px] bg-primary/55 shadow-[inset_0_1px_3px_rgb(0_0_0/0.6)]'
              style={boxStyle(pressed)}
            />
          )}

          <Spot
            box={LIGHTS}
            label='IKEA lighting: turn the lights on or off'
            onClick={() =>
              changeTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            }
            works
          >
            <span className='block font-medium'>IKEA Lighting</span>
            <span className='block text-white/70'>Click for the lights</span>
          </Spot>
        </div>
      </div>
      <figcaption className='p-4 text-center text-muted-foreground text-sm'>
        My desk setup in 2025
      </figcaption>
    </figure>
  )
}
