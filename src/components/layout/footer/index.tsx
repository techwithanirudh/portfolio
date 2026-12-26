import { UserButton } from '@/components/features/auth'
import { GuestbookBand } from '@/components/guestbook-band'
import { Clock } from '@/components/layout/footer/clock'
import { SoundToggle } from '@/components/layout/footer/sound-toggle'
import { ThemeToggle } from '@/components/layout/header/theme-toggle'
import { ViewAnimation } from '@/components/view-animation'
import { owner } from '@/constants/site'
import { cn } from '@/lib/utils'
import { Links } from './links'

export const Footer = () => (
  <footer className='flex flex-col'>
    <GuestbookBand />
    <div
      className={cn(
        'container mx-auto flex flex-col gap-10 px-6 py-12 pb-28',
        'border-border border-b border-dashed',
        'sm:gap-16 sm:px-8 sm:pt-16 sm:pb-24 md:pb-16'
      )}
    >
      <Links />
      <div className='grid grid-cols-[auto_1fr] items-center gap-6 max-md:border-border max-md:border-t max-md:border-dashed max-md:pt-8 md:grid-cols-[1fr_auto_1fr]'>
        <ViewAnimation className='flex w-min' delay={0.1}>
          <UserButton className='size-9' />
        </ViewAnimation>
        {/* On phones the controls row comes first and the copyright closes the footer */}
        <div className='flex items-center justify-center max-md:order-last max-md:col-span-2'>
          <ViewAnimation delay={0.15}>
            <p className='text-balance text-center text-muted-foreground text-sm md:whitespace-nowrap'>
              &copy; {new Date().getFullYear()} {owner}. All rights reserved.
            </p>
          </ViewAnimation>
        </div>
        <ViewAnimation
          className='flex flex-wrap items-center justify-end gap-2'
          delay={0.2}
        >
          <Clock />
          <SoundToggle />
          <ThemeToggle />
        </ViewAnimation>
      </div>
    </div>
  </footer>
)
