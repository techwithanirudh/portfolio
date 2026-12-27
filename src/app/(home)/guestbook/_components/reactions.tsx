'use client'

import { useSound } from '@web-kits/audio/react'
import { useOptimisticAction } from 'next-safe-action/hooks'
import { useRef, useState } from 'react'
import type { z } from 'zod'
import { useSignInModal } from '@/components/features/auth/sign-in-modal'
import { Icons } from '@/components/icons/icons'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { pages } from '@/constants/pages'
import { error, pop } from '@/lib/audio/minimal'
import { getActionErrorMessage } from '@/lib/safe-action/error-message'
import { toast } from '@/lib/toast'
import type { GuestbookReactionSchema } from '@/lib/validators/guestbook'
import type { GuestbookReactionItem } from '@/types/guestbook'
import { toggleGuestbookReaction } from '../actions/guestbook'
import { type PeeledSticker, ReactionStickers } from './reaction-stickers'
import { StickerSheet } from './sticker-sheet'

/** A blank sticker that turns up with the note's hover or focus. Touch always has it */
const BLANK =
  "relative grid size-7.5 place-items-center after:absolute after:-inset-[5px] before:absolute before:inset-[2.5px] before:rounded-full before:bg-white before:shadow-[0_1px_2px_rgb(0_0_0/0.35)] before:content-[''] text-[#666] transition-[color,opacity,scale,rotate] duration-200 ease-out-strong -rotate-8 rounded-full pointer-fine:-rotate-45 pointer-fine:scale-60 pointer-fine:opacity-0 pointer-fine:group-focus-within/note:-rotate-8 pointer-fine:group-focus-within/note:scale-100 pointer-fine:group-focus-within/note:opacity-100 pointer-fine:group-hover/note:-rotate-8 pointer-fine:group-hover/note:scale-100 pointer-fine:group-hover/note:opacity-100 pointer-fine:data-popup-open:rotate-45 pointer-fine:data-popup-open:scale-100 pointer-fine:data-popup-open:opacity-100 data-popup-open:rotate-45 hover:text-[#111]"

const plus = <Icons.add className='relative size-3' strokeWidth={2.5} />

interface GuestbookReactionsProps {
  canReact: boolean
  entryId: number
  reactions: GuestbookReactionItem[]
}

interface OptimisticState {
  reactions: GuestbookReactionItem[]
}

const updateOptimisticReactions = (
  state: OptimisticState,
  payload: z.infer<typeof GuestbookReactionSchema>
) => {
  const { emoji } = payload
  const existing = state.reactions.find((item) => item.emoji === emoji)

  if (!existing) {
    return {
      reactions: [
        ...state.reactions,
        {
          count: 1,
          emoji,
          reacted: true,
        },
      ],
    }
  }

  const nextReacted = !existing.reacted
  const nextCount = existing.reacted
    ? Math.max(existing.count - 1, 0)
    : existing.count + 1

  const updated = state.reactions
    .map((item) =>
      item.emoji === emoji
        ? {
            ...item,
            count: nextCount,
            reacted: nextReacted,
          }
        : item
    )
    .filter((item) => item.count > 0)

  return { reactions: updated }
}

export const GuestbookReactions = ({
  entryId,
  reactions,
  canReact,
}: GuestbookReactionsProps) => {
  const { openSignIn } = useSignInModal()
  const [isOpen, setIsOpen] = useState(false)
  const peeled = useRef<PeeledSticker>(null)
  const playError = useSound(error)
  const playReaction = useSound(pop)

  const { execute, isExecuting, optimisticState } = useOptimisticAction(
    toggleGuestbookReaction,
    {
      currentState: { reactions },
      onError: ({ error: failure }) => {
        playError()
        toast.error(
          getActionErrorMessage(
            failure,
            "Your reaction didn't stick. Try again."
          )
        )
      },
      updateFn: updateOptimisticReactions,
    }
  )

  const optimisticReactions = optimisticState.reactions

  const handleReaction = (emoji: string, from?: DOMRect) => {
    if (isExecuting) {
      return
    }
    playReaction()
    peeled.current = { emoji, from }
    execute({ emoji, entryId })
    setIsOpen(false)
  }

  return (
    <div className='mt-0.5 -mr-1 -mb-[15px] flex flex-wrap items-center justify-end gap-x-2 gap-y-2.5'>
      {canReact ? (
        <Popover onOpenChange={setIsOpen} open={isOpen}>
          <PopoverTrigger
            aria-disabled={isExecuting}
            aria-label='Add a reaction'
            className={BLANK}
          >
            {plus}
          </PopoverTrigger>
          <PopoverContent
            align='end'
            className='w-fit gap-0 p-0'
            sideOffset={8}
          >
            <StickerSheet
              onPick={handleReaction}
              used={optimisticReactions
                .filter(({ reacted }) => reacted)
                .map(({ emoji }) => emoji)}
            />
          </PopoverContent>
        </Popover>
      ) : (
        <button
          aria-label='Sign in to react'
          className={BLANK}
          onClick={() => openSignIn(pages.guestbook.path)}
          title='Sign in to react'
          type='button'
        >
          {plus}
        </button>
      )}
      {optimisticReactions.map(({ count, emoji, reacted }, index) => {
        const stickers = {
          count,
          emoji,
          isMine: reacted,
          peeled,
          seed: entryId + index,
        }
        return canReact ? (
          <button
            aria-disabled={isExecuting}
            aria-label={`${emoji} ${count}`}
            aria-pressed={reacted}
            className='relative rounded-md transition-[scale,rotate] duration-200 ease-out-strong after:absolute after:-inset-[5px] hover:-rotate-3 hover:scale-110 active:scale-95'
            key={emoji}
            onClick={() => handleReaction(emoji)}
            type='button'
          >
            <ReactionStickers {...stickers} />
          </button>
        ) : (
          <span aria-label={`${emoji} ${count}`} key={emoji} role='img'>
            <ReactionStickers {...stickers} />
          </span>
        )
      })}
    </div>
  )
}
