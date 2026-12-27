'use client'

import type { ReactNode } from 'react'
import { Icons } from '@/components/icons/icons'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ViewAnimation } from '@/components/view-animation'
import { staggerDelay } from '@/lib/stagger'
import type { GuestbookEntryItem } from '@/types/guestbook'
import { GuestbookEntryCard } from './entry-card'

const EntriesNotice = ({ children }: { children: ReactNode }) => (
  <div className='flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 text-center'>
    <Icons.mail className='size-6 text-muted-foreground' />
    <p className='text-muted-foreground text-sm'>{children}</p>
  </div>
)

interface GuestbookEntriesProps {
  currentUserId: string | null
  entries: GuestbookEntryItem[]
  isAdmin: boolean
}

export const GuestbookEntries = ({
  currentUserId,
  entries,
  isAdmin,
}: GuestbookEntriesProps) => {
  if (entries.length === 0) {
    return (
      <EntriesNotice>
        No entries yet. Sign the guestbook to leave the first one.
      </EntriesNotice>
    )
  }

  return (
    <div className='min-h-0 flex-1'>
      <ScrollArea
        className='h-full w-full'
        data-lenis-prevent
        viewportProps={{ 'aria-label': 'Guestbook entries', role: 'region' }}
      >
        <div className='dashed-stack'>
          {entries.map((entry, index) => (
            <ViewAnimation delay={staggerDelay(index)} key={entry.id}>
              <GuestbookEntryCard
                currentUserId={currentUserId}
                entry={entry}
                isAdmin={isAdmin}
              />
            </ViewAnimation>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

/** Blank at first, since the entries fade in. The text only shows on a slow load */
export const GuestbookEntriesLoading = () => (
  <p
    className='flex flex-1 animate-delayed-show items-center justify-center text-muted-foreground text-sm [animation-delay:1s]'
    role='status'
  >
    Loading entries…
  </p>
)

export const GuestbookEntriesError = () => (
  <EntriesNotice>
    Couldn't load the entries right now. Refresh the page in a bit.
  </EntriesNotice>
)
