import { InlineMarkdown } from '@/components/inline-markdown'
import { codingSetup } from '@/constants/portfolio/uses'

export function Coding() {
  return (
    <div className='p-6'>
      <p className='text-muted-foreground'>
        <InlineMarkdown linkClassName='link-underline' text={codingSetup} />
      </p>
    </div>
  )
}
