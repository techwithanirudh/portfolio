import type { Metadata } from 'next'
import { AboutPageJsonLd } from '@/components/json-ld'
import { Section } from '@/components/layout/sections'
import { HeroSection } from '@/components/layout/sections/hero'
import { SectionDivider } from '@/components/layout/sections/separator'
import { Wrapper } from '@/components/layout/wrapper'
import { ViewAnimation } from '@/components/view-animation'
import { pages } from '@/constants/pages'
import { software } from '@/constants/portfolio/uses'
import { createMetadata } from '@/lib/metadata'
import { SoftwareGrid } from './_components/software'

const { description, path, title } = pages.uses

export const metadata: Metadata = createMetadata({
  alternates: { canonical: path },
  description,
  openGraph: { url: path },
  title,
})

export default function UsesPage() {
  return (
    <Wrapper>
      <HeroSection description={description} title={title} />
      <SectionDivider />
      <Section>
        <ViewAnimation delay={0.1}>
          <SoftwareGrid items={software} />
        </ViewAnimation>
      </Section>
      <AboutPageJsonLd description={description} path={path} title={title} />
    </Wrapper>
  )
}
