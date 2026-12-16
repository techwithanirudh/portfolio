'use client'

import type { TOCItemType } from 'fumadocs-core/toc'
import { useItems } from 'fumadocs-ui/components/toc'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { useMediaQuery } from 'usehooks-ts'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

// His artwork is a big string, so only screens with a gutter to show him load it
const LongSimba = dynamic(() => import('./long-simba'), { ssr: false })

const TICK_GAP_PX = 24
/** Lines the first tick up with Simba's paws at rest */
const FIRST_TICK_PX = 62

export function TOCMinimap({
  className,
  items,
}: {
  className?: string
  items: TOCItemType[]
}) {
  if (!items.length) {
    return null
  }

  return <TOCMinimapContent className={className} />
}

/** How far down the ticks an item sits, kept current as a short window squeezes them */
function useTickOffset(index: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const ticks = ref.current
    if (!ticks) {
      return
    }
    const measure = () => {
      const tick = ticks.children[index]
      if (tick instanceof HTMLElement) {
        setOffset(tick.offsetTop)
      }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(ticks)
    return () => observer.disconnect()
  }, [index])

  return [ref, offset] as const
}

function TOCMinimapContent({ className }: { className?: string }) {
  const items = useItems()
  const [open, setOpen] = useState(false)
  const [pointedAt, setPointedAt] = useState<number | null>(null)
  const hasGutter = useMediaQuery('(min-width: 96rem)', {
    initializeWithValue: false,
  })
  const reading = Math.max(
    items.findLastIndex((item) => item.active),
    0
  )
  const reach = pointedAt ?? reading
  const [ticksRef, stretch] = useTickOffset(reach)

  return (
    <div
      className={cn(
        'hidden w-[62px] shrink-0 2xl:absolute 2xl:inset-y-0 2xl:right-full 2xl:block',
        className
      )}
      data-toc-minimap=''
    >
      <div className='sticky top-18'>
        {/* A popover rather than a hover card: hover still opens it, and
            click, Enter or Space open it too with focus moved into the list */}
        <Popover
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) {
              setPointedAt(null)
            }
          }}
          open={open}
        >
          <PopoverTrigger
            closeDelay={100}
            delay={100}
            openOnHover
            render={
              <button
                aria-label='Open table of contents'
                className='relative block w-full pb-4 outline-none focus-visible:ring-2 focus-visible:ring-ring/50'
                style={{ paddingTop: FIRST_TICK_PX }}
                type='button'
              />
            }
          >
            <div
              className='relative mr-1.5 ml-auto flex w-3 flex-col justify-between'
              ref={ticksRef}
              style={{
                height: `min(${(items.length - 1) * TICK_GAP_PX + 2}px, 100dvh - 15rem)`,
              }}
            >
              {items.map((item, index) => (
                <div
                  aria-hidden
                  className='h-0.5 w-3 shrink-0 rounded-xs bg-muted-foreground/50 transition-[background-color,width] data-[depth=3]:w-2 data-[depth=4]:w-1 data-[active=true]:bg-primary data-[reached=true]:bg-primary'
                  data-active={item.active}
                  data-depth={item.original.depth}
                  data-reached={index === pointedAt}
                  key={item.id}
                />
              ))}
            </div>
            <span className='absolute top-0 left-0'>
              {hasGutter && (
                <LongSimba
                  happy={reach === items.length - 1}
                  stretch={stretch}
                />
              )}
            </span>
          </PopoverTrigger>

          <PopoverContent
            align='start'
            alignOffset={FIRST_TICK_PX - 24}
            aria-label='On this page'
            className='w-60 gap-0 overflow-hidden border p-0 ring-0'
            side='right'
            sideOffset={8}
          >
            <ul className='flex max-h-[calc(100dvh-10rem)] w-full flex-col overflow-y-auto px-3 py-3 text-sm'>
              {items.map((item, index) => (
                <li key={item.id}>
                  <a
                    className='line-clamp-2 w-full rounded-sm px-3 py-1 text-muted-foreground transition-colors hover:text-foreground data-[depth=3]:pl-6 data-[depth=4]:pl-9 data-[active=true]:text-primary'
                    data-active={item.active}
                    data-depth={item.original.depth}
                    href={item.original.url}
                    onClick={() => setOpen(false)}
                    onFocus={() => setPointedAt(index)}
                    onPointerEnter={() => setPointedAt(index)}
                  >
                    {item.original.title}
                  </a>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
