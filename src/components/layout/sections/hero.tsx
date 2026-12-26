import type { ReactNode } from 'react'
import { Section } from '@/components/layout/sections'
import { ViewAnimation } from '@/components/view-animation'
import { cn } from '@/lib/utils'

type HeroProps = {
  action?: ReactNode
  caption?: ReactNode
  description?: ReactNode
} & (
  | { heading?: never; title: ReactNode }
  /** Replaces the h1, styled with heroTitleClassName (the about hero's bonk chip) */
  | { heading: ReactNode; title?: never }
)

export const heroTitleClassName =
  'typography-hero text-balance font-normal text-3xl leading-tight tracking-tighter sm:text-4xl sm:leading-tight md:text-5xl md:leading-tight'

export const TitleDot = () => <span className='text-primary'>.</span>

export const HeroSection = ({
  action,
  caption,
  heading,
  title,
  description,
}: HeroProps) => (
  <Section className='px-6 sm:p-4'>
    <div className='flex flex-col items-start justify-center gap-4 py-12 sm:py-6 lg:px-2 lg:py-12'>
      <div className='flex w-full flex-col gap-2 sm:gap-4'>
        {caption && (
          <ViewAnimation>
            <small className='block text-balance text-muted-foreground text-sm sm:text-base'>
              {caption}
            </small>
          </ViewAnimation>
        )}
        <ViewAnimation
          className={cn(
            action &&
              'flex flex-wrap items-center justify-between gap-x-4 gap-y-3'
          )}
          delay={0.1}
        >
          {heading ?? (
            <h1 className={heroTitleClassName}>
              {title}
              {typeof title === 'string' && <TitleDot />}
            </h1>
          )}
          {action}
        </ViewAnimation>
        {description && (
          <ViewAnimation delay={0.15}>
            <p className='text-pretty text-lg text-muted-foreground leading-relaxed tracking-tight'>
              {description}
            </p>
          </ViewAnimation>
        )}
      </div>
    </div>
  </Section>
)
