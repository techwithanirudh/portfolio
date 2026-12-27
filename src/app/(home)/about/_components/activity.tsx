import { externalLinkProps } from '@/components/external-link'
import { Icons } from '@/components/icons/icons'
import { Section } from '@/components/layout/sections'
import { SectionHeader } from '@/components/layout/sections/header'
import { buttonVariants } from '@/components/ui/button'
import { ViewAnimation } from '@/components/view-animation'
import { githubUrl } from '@/constants/config'
import { sectionIds } from '@/constants/pages'

export default function ActivityHeader(): React.ReactElement {
  return (
    <Section
      className='flex flex-wrap items-center justify-between gap-6 px-6 pt-10 pb-12'
      id={sectionIds.activity}
    >
      <SectionHeader title='Activity' />
      <ViewAnimation delay={0.15}>
        <a
          className={buttonVariants({ size: 'sm', variant: 'outline' })}
          href={githubUrl}
          {...externalLinkProps}
        >
          <Icons.github />
          GitHub
        </a>
      </ViewAnimation>
    </Section>
  )
}
