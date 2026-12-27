import { type KeyboardEvent, useEffect, useRef } from 'react'
import { Icons } from '@/components/icons/icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { handwriting } from '../handwriting'
import { isSendShortcut } from '../shortcut'

interface EntryEditFormProps {
  draft: string
  isBusy: boolean
  isSaving: boolean
  onCancel: () => void
  onChange: (value: string) => void
  onSave: () => void
}

export const EntryEditForm = ({
  draft,
  isBusy,
  isSaving,
  onCancel,
  onChange,
  onSave,
}: EntryEditFormProps) => {
  const text = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const end = text.current?.value.length ?? 0
    text.current?.focus({ preventScroll: true })
    text.current?.setSelectionRange(end, end)
  }, [])

  const cancelOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !event.nativeEvent.isComposing &&
      !isBusy
    ) {
      event.stopPropagation()
      onCancel()
    }
  }

  return (
    <div className='space-y-3'>
      <textarea
        aria-label='Edit message'
        className={cn(
          handwriting(draft),
          'field-sizing-content block w-full resize-none border-foreground/30 border-b border-dashed bg-transparent pb-1 caret-primary outline-none focus-visible:border-foreground/70 disabled:opacity-60'
        )}
        disabled={isBusy}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (isSendShortcut(event)) {
            event.preventDefault()
            onSave()
            return
          }
          cancelOnEscape(event)
        }}
        ref={text}
        value={draft}
      />
      <div className='flex flex-wrap gap-2'>
        <Button
          className='px-4'
          disabled={isBusy}
          onClick={onSave}
          onKeyDown={cancelOnEscape}
          size='sm'
          type='button'
        >
          {isSaving ? <Icons.spinner className='size-4 animate-spin' /> : null}
          Save
        </Button>
        <Button
          disabled={isBusy}
          onClick={onCancel}
          onKeyDown={cancelOnEscape}
          size='sm'
          type='button'
          variant='ghost'
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
