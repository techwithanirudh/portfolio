import type { ReactNode } from 'react'
import { Section } from '@/components/layout/sections'
import { SectionHeader } from './header'
import { SectionMoreLink } from './more-link'

interface ListSectionProps {
  children: ReactNode
  id?: string
  more?: { delay?: number; href: string; label: ReactNode }
  title: ReactNode
}

export const ListSection = ({
  children,
  id,
  more,
  title,
}: ListSectionProps) => (
  <Section className='relative w-full pt-12' id={id}>
    <div className='flex flex-col gap-12'>
      <SectionHeader className='px-6' title={title} />
      <div>
        {children}
        {more && (
          <SectionMoreLink delay={more.delay} href={more.href}>
            {more.label}
          </SectionMoreLink>
        )}
      </div>
    </div>
  </Section>
)
