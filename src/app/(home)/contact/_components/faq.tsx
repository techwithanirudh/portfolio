import { SectionHeader } from '@/components/layout/sections/header'
import {
  SplitSection,
  SplitSectionContent,
  SplitSectionSidebar,
} from '@/components/layout/sections/split'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { ViewAnimation } from '@/components/view-animation'
import { faq } from '@/constants/portfolio/faq'
import { staggerDelay } from '@/lib/stagger'
import { AskSimbaLink } from './ask-simba-link'

export const FAQ = () => (
  <SplitSection fill>
    <SplitSectionSidebar>
      <SectionHeader
        description={
          <>
            Still curious? <AskSimbaLink />, he's read everything on this site.
          </>
        }
        sticky
        title='Frequently asked questions'
      />
    </SplitSectionSidebar>

    <SplitSectionContent className='flex'>
      {/* The first answer starts open, so the section isn't just four closed rows */}
      <Accordion className='w-full' defaultValue={['index-0']}>
        {faq.map((item, index) => (
          <ViewAnimation
            className='flex grow flex-col border-border not-last:border-b border-dashed'
            delay={staggerDelay(index)}
            key={item.question}
          >
            <AccordionItem
              className='relative flex grow flex-col justify-center transition-colors hover:bg-card has-focus-visible:bg-card'
              value={`index-${index}`}
            >
              <AccordionTrigger className='static items-center gap-4 rounded-none px-6 py-6 text-base after:absolute after:inset-0 hover:no-underline focus-visible:border-transparent focus-visible:ring-0 focus-visible:after:ring-1 focus-visible:after:ring-primary/60 focus-visible:after:ring-inset md:text-lg'>
                {item.question}
              </AccordionTrigger>
              <AccordionContent className='relative z-1 max-w-xl px-6 pb-6 text-base text-muted-foreground leading-relaxed'>
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          </ViewAnimation>
        ))}
      </Accordion>
    </SplitSectionContent>
  </SplitSection>
)
