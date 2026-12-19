'use client'

import type { ReactNode } from 'react'
import { Icons } from '@/components/icons/icons'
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
    <div className='grid flex-1 content-start items-start gap-x-7 gap-y-8 bg-dashed p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-3'>
      {entries.map((entry) => (
        <GuestbookEntryCard
          currentUserId={currentUserId}
          entry={entry}
          isAdmin={isAdmin}
          key={entry.id}
        />
      ))}
    </div>
  )
}

export const GuestbookEntriesError = () => (
  <EntriesNotice>
    Couldn't load the entries right now. Refresh the page in a bit.
  </EntriesNotice>
)
