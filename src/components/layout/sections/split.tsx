import type { ReactNode } from 'react'
import { Section } from '@/components/layout/sections'
import { cn } from '@/lib/utils'

interface SplitSectionProps {
  children: ReactNode
  /** Stretch to the bottom of the page instead of leaving a filler below */
  fill?: boolean
}

export const SplitSection = ({ children, fill }: SplitSectionProps) => (
  <Section fill={fill}>
    <div
      className={cn(
        'grid divide-y divide-dashed divide-border lg:grid-cols-2 lg:divide-x lg:divide-y-0',
        fill && 'flex-1'
      )}
    >
      {children}
    </div>
  </Section>
)

interface SplitSectionSidebarProps {
  children: ReactNode
  className?: string
}

export const SplitSectionSidebar = ({
  children,
  className,
}: SplitSectionSidebarProps) => (
  <div className={cn('flex flex-col gap-4 px-6 py-8', className)}>
    {children}
  </div>
)

interface SplitSectionContentProps {
  children: ReactNode
  className?: string
  inset?: boolean
}

export const SplitSectionContent = ({
  children,
  inset,
  className,
}: SplitSectionContentProps) => (
  <div className={cn(inset && 'px-6 py-8', className)}>{children}</div>
)
