import { Children, type ReactNode } from 'react'
import { ViewAnimation } from '@/components/view-animation'
import { staggerDelay } from '@/lib/stagger'
import { cn } from '@/lib/utils'

export interface SectionHeaderProps {
  as?: 'h1' | 'h2'
  children?: ReactNode
  className?: string
  description?: ReactNode
  sticky?: boolean
  title: ReactNode
}

export const SectionHeader = ({
  title,
  description,
  children,
  className,
  as: Heading = 'h2',
  sticky = false,
}: SectionHeaderProps) => (
  <div
    className={cn(
      'flex flex-col items-start gap-4 text-left',
      sticky ? 'sm:sticky sm:top-16' : null,
      className
    )}
  >
    <ViewAnimation>
      <Heading
        className={cn(
          'typography-title text-balance font-normal text-[1.75rem] leading-tight tracking-tighter sm:text-3xl',
          'md:text-5xl'
        )}
      >
        {title}
      </Heading>
    </ViewAnimation>
    {description && (
      <ViewAnimation delay={0.1}>
        <p className='text-pretty text-[0.95rem] text-muted-foreground sm:text-base'>
          {description}
        </p>
      </ViewAnimation>
    )}
    {Children.map(Children.toArray(children), (child, index) =>
      child ? (
        <ViewAnimation delay={staggerDelay(index, 0.1)}>{child}</ViewAnimation>
      ) : null
    )}
  </div>
)
