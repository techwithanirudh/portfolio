// adapted from https://github.com/braydoncoyer/braydoncoyer.dev/
import { BlurImage } from '@/components/blur-image'
import { AdjacentNav } from '@/components/features/adjacent-nav'
import { TagCard } from '@/components/features/blog/tag-card'
import { Section } from '@/components/layout/sections'
import { ViewAnimation } from '@/components/view-animation'
import { formatLongDate } from '@/lib/format-date'
import type { BlogPage } from '@/lib/source'
import type { Adjacent } from '@/lib/source/adjacent'
import { staggerDelay } from '@/lib/stagger'
import { cn } from '@/lib/utils'

interface HeaderProps {
  next?: Adjacent
  page: BlogPage
  previous?: Adjacent
}

/** Glass over the cover, the same in light and dark mode */
const onCover = 'border-white/20 bg-white/10 text-white hover:bg-white/20'

export const Header = ({ next, page, previous }: HeaderProps) => {
  const { image, tags } = page.data

  return (
    // `isolate` gives the card's blended and z-indexed layers their own stacking
    // context, so none can rise past the sticky site header
    <Section className='isolate'>
      <FrameDecoration />
      <div className='relative h-[280px] overflow-clip md:h-[420px] lg:h-[600px]'>
        <div className='relative flex h-full w-full flex-col justify-end overflow-hidden rounded-2xl shadow-xl'>
          {image && (
            <BlurImage
              alt=''
              className='absolute inset-0 h-full w-full'
              fill
              imageClassName='object-cover'
              loading='eager'
              sizes='(min-width: 1024px) 800px, 100vw'
              src={image}
            />
          )}
          <div
            className='absolute inset-0 bg-linear-to-t from-black/70 via-black/30 to-transparent'
            style={{ viewTransitionName: 'none' }}
          />
          <AdjacentNav
            // Inside the frame lines, on the same inset as the tags and title
            buttonClassName={cn(
              onCover,
              'shadow-none ring-0 dark:bg-white/10 dark:hover:bg-white/20'
            )}
            className='absolute top-8 right-8 z-10 md:top-16 md:right-16'
            next={next}
            noun='post'
            previous={previous}
          />
          <div className='relative z-5 mt-auto p-8 md:p-16'>
            {tags?.length ? (
              <div className='mb-3 flex flex-wrap gap-2 md:mb-4'>
                {tags.map((tag, index) => (
                  <ViewAnimation delay={staggerDelay(index, 0.1)} key={tag}>
                    <TagCard
                      className={cn(
                        onCover,
                        'border px-2.5 py-1 md:px-3 md:py-2 [&_span]:text-white [&_svg]:text-white/70'
                      )}
                      name={tag}
                    />
                  </ViewAnimation>
                ))}
              </div>
            ) : null}
            <div className='mb-4 space-y-4 text-balance'>
              <h1 className='typography-hero max-w-2xl text-balance font-medium text-3xl text-white leading-tight tracking-tight sm:text-4xl md:text-5xl'>
                {page.data.title}
              </h1>
              <p className='typography-body hidden max-w-3xl text-pretty text-slate-100 leading-8 md:block dark:text-foreground/85'>
                {page.data.description}
              </p>
            </div>
            <p className='text-slate-200 text-xs dark:text-foreground/45'>
              {formatLongDate(page.data.date)}
            </p>
          </div>
        </div>
      </div>
    </Section>
  )
}

const horizontalTick = 'h-px w-2'
const verticalTick = 'h-2 w-px'

const cornerTicks = [
  ['top-12 left-[44.5px]', horizontalTick],
  ['top-[44.5px] left-[48px]', verticalTick],
  ['top-12 right-[44.5px]', horizontalTick],
  ['top-[44.5px] right-[48px]', verticalTick],
  ['bottom-12 left-[44.5px]', horizontalTick],
  ['bottom-[44.5px] left-[48px]', verticalTick],
  ['right-[44.5px] bottom-12', horizontalTick],
  ['right-[48px] bottom-[44.5px]', verticalTick],
] as const

const FrameDecoration = () => (
  <>
    <span className='absolute top-6 z-4 h-px w-full bg-zinc-500/40 mix-blend-screen md:top-12 dark:bg-white/15' />
    <span className='absolute bottom-6 z-4 h-px w-full bg-zinc-500/40 mix-blend-screen md:bottom-12 dark:bg-white/15' />
    <span className='absolute left-6 z-4 h-full w-px bg-zinc-500/40 mix-blend-screen md:left-12 dark:bg-white/15' />
    <span className='absolute right-6 z-4 h-full w-px bg-zinc-500/40 mix-blend-screen md:right-12 dark:bg-white/15' />
    {cornerTicks.map(([position, size]) => (
      <span
        className={`absolute ${position} z-5 hidden ${size} bg-white/80 md:block dark:bg-white/40`}
        key={position}
      />
    ))}
  </>
)
