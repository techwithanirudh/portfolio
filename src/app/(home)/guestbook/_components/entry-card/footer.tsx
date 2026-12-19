import type { GuestbookEntryItem } from '@/types/guestbook'
import { GuestbookReactions } from '../reactions'
import { Signature } from './signature'

export const EntryFooter = ({
  canReact,
  entry,
}: {
  canReact: boolean
  entry: GuestbookEntryItem
}) => (
  <div className='flex w-full flex-wrap items-end justify-between gap-4 empty:hidden'>
    <GuestbookReactions
      canReact={canReact}
      entryId={entry.id}
      reactions={entry.reactions}
    />
    {entry.signature ? (
      <Signature name={entry.name} src={entry.signature} />
    ) : null}
  </div>
)
