import { Icons } from '@/components/icons/icons'
import { HeroSection } from '@/components/layout/sections/hero'
import { buttonVariants } from '@/components/ui/button'

/** Shared by the index and the tag pages, so switching tags moves nothing */
export const Hero = ({
  description,
  title,
}: {
  description: string
  title: string
}) => (
  <HeroSection
    action={
      <a
        aria-label='RSS feed'
        className={buttonVariants({
          className:
            'relative text-muted-foreground after:absolute after:-inset-0.5 hover:text-foreground',
          size: 'icon',
          variant: 'ghost',
        })}
        href='/blog/rss.xml'
        rel='noopener'
        target='_blank'
      >
        <Icons.rss className='size-5' />
      </a>
    }
    // Two lines on phones, where the index description wraps and a post count doesn't
    description={
      <span className='block max-sm:min-h-[2lh]'>{description}</span>
    }
    title={title}
  />
)
