import { type MouseEvent, useState } from 'react'
import { Icons } from '@/components/icons/icons'
import {
  EmojiPicker,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerSearch,
} from '@/components/ui/emoji-picker'

const STICKERS = [
  '👋',
  '❤️',
  '🔥',
  '👏',
  '🤣',
  '🎉',
  '👀',
  '😍',
  '🙂',
  '✨',
  '💯',
]

const CELL =
  'relative grid size-11 place-items-center rounded-md text-[1.375rem] leading-none'

/** Stickers to peel off. The ones already on the note leave a gap behind */
export const StickerSheet = ({
  onPick,
  used,
}: {
  onPick: (emoji: string, from?: DOMRect) => void
  used: string[]
}) => {
  const [isSearching, setIsSearching] = useState(false)

  if (isSearching) {
    return (
      <EmojiPicker
        className='h-[342px]'
        onEmojiSelect={({ emoji }) => onPick(emoji)}
      >
        <EmojiPickerSearch autoFocus />
        <EmojiPickerContent />
        <EmojiPickerFooter />
      </EmojiPicker>
    )
  }

  const pick = (emoji: string) => (event: MouseEvent<HTMLElement>) =>
    onPick(emoji, event.currentTarget.getBoundingClientRect())

  return (
    <div className='grid grid-cols-4 p-1.5'>
      {STICKERS.map((emoji) => {
        const isUsed = used.includes(emoji)
        return (
          <button
            aria-label={emoji}
            aria-pressed={isUsed}
            className={CELL}
            key={emoji}
            onClick={pick(emoji)}
            type='button'
          >
            {isUsed ? (
              <span className='opacity-15 brightness-0 dark:invert'>
                {emoji}
              </span>
            ) : (
              <span className='sticker transition-[scale,rotate] duration-200 ease-out-strong [button:active>&]:scale-95 [button:focus-visible>&]:scale-115 [button:hover>&]:-rotate-6 [button:hover>&]:scale-115'>
                {emoji}
              </span>
            )}
          </button>
        )
      })}
      <button
        aria-label='Search all emoji'
        className={`${CELL} text-muted-foreground transition-colors hover:text-foreground`}
        onClick={() => setIsSearching(true)}
        type='button'
      >
        <Icons.search className='size-4.5' />
      </button>
    </div>
  )
}
