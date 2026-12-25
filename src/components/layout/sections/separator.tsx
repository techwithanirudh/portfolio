import { Section } from '@/components/layout/sections'
import { cn } from '@/lib/utils'

interface SectionDividerProps {
  variant?: 'dashed' | 'transparent'
}

export const SectionDivider = ({ variant = 'dashed' }: SectionDividerProps) => (
  <Section sectionClassName='max-sm:hidden'>
    <div className={cn('h-8', variant === 'dashed' && 'bg-dashed')} />
  </Section>
)
