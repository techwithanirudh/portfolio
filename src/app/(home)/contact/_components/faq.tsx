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
  <SplitSection>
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

    <SplitSectionContent>
      {/* The first answer starts open, so the section isn't just four closed rows */}
      <Accordion className='w-full' defaultValue={['index-0']}>
        {faq.map((item, index) => (
          <ViewAnimation
            className='border-border not-last:border-b border-dashed'
            delay={staggerDelay(index)}
            key={item.question}
          >
            <AccordionItem value={`index-${index}`}>
              <AccordionTrigger className='items-center gap-4 rounded-none px-6 text-base hover:bg-card hover:no-underline focus-visible:border-transparent focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-primary/60 focus-visible:ring-inset'>
                {item.question}
              </AccordionTrigger>
              <AccordionContent className='max-w-xl px-6 pt-1 pb-5 text-muted-foreground leading-relaxed'>
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          </ViewAnimation>
        ))}
      </Accordion>
    </SplitSectionContent>
  </SplitSection>
)
