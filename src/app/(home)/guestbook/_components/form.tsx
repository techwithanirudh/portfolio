'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useHookFormAction } from '@next-safe-action/adapter-react-hook-form/hooks'
import { Suspense, use, useEffect, useRef, useState } from 'react'
import { useWatch } from 'react-hook-form'
import { useSignInModal } from '@/components/features/auth/sign-in-modal'
import { Icons } from '@/components/icons/icons'
import { Button } from '@/components/ui/button'
import { SignaturePad } from '@/components/ui/signature-pad'
import { pages } from '@/constants/pages'
import { useSession } from '@/lib/auth-client'
import { getActionErrorMessage } from '@/lib/safe-action/error-message'
import { cn } from '@/lib/utils'
import {
  GUESTBOOK_MESSAGE_MAX_LENGTH,
  GuestbookEntrySchema,
} from '@/lib/validators/guestbook'
import type { SessionUser } from '@/server/auth'
import { createGuestbookEntry } from '../actions/guestbook'
import { dropDraft, readDraft, saveDraft } from './draft'
import { handwriting } from './handwriting'
import { Paper } from './paper'
import { tearOff } from './pin-up'
import { isSendShortcut } from './shortcut'

const POST_FAILED = "Couldn't post that. Try again."
/** The count shows up once this few characters are left */
const COUNTDOWN_FROM = 60

interface PadPaperProps {
  /** How many sheets down the pad it is */
  depth: number
  nextId: Promise<number>
}

const NextPaper = ({ depth, nextId }: PadPaperProps) => (
  <Paper seed={use(nextId) + depth} />
)

/** The paper the next entry will be on, so it's the same sheet on the wall */
const PadPaper = (props: PadPaperProps) => (
  <Suspense fallback={<Paper seed={props.depth} />}>
    <NextPaper {...props} />
  </Suspense>
)

export const GuestbookForm = ({
  initialUser,
  nextId,
}: {
  initialUser: SessionUser | null
  nextId: Promise<number>
}) => {
  const { openSignIn } = useSignInModal()
  const { data: session, isPending } = useSession()
  // The server's user stands in until the client's first session check settles
  const [checked, setChecked] = useState(false)
  if (!(isPending || checked)) {
    setChecked(true)
  }
  const user = checked ? session?.user : initialUser
  const sheet = useRef<HTMLDivElement>(null)
  // Counts the sheets used, so each one starts with a blank signature
  const [sheetNumber, setSheetNumber] = useState(1)

  const { form, action, handleSubmitWithAction } = useHookFormAction(
    createGuestbookEntry,
    zodResolver(GuestbookEntrySchema),
    {
      actionProps: {
        onError: () => tearOff(null),
        onSuccess: () => {
          dropDraft()
          form.reset({ message: '', signature: undefined })
          setSheetNumber((current) => current + 1)
        },
      },
      formProps: { defaultValues: { message: '', signature: undefined } },
    }
  )

  useEffect(() => {
    const draft = readDraft()
    if (draft && !form.getValues('message')) {
      form.reset(draft)
      setSheetNumber((current) => current + 1)
    }
  }, [form])

  const message = useWatch({ control: form.control, name: 'message' })
  const { isExecuting } = action
  const { errors } = form.formState
  const left = GUESTBOOK_MESSAGE_MAX_LENGTH - message.length
  const error =
    errors.message?.message ??
    errors.signature?.message ??
    (action.hasErrored
      ? getActionErrorMessage(action.result, POST_FAILED)
      : undefined)

  const signIn = () => {
    saveDraft(form.getValues())
    openSignIn(pages.guestbook.path)
  }

  return (
    <form
      className='mx-auto w-full max-w-[23.625rem]'
      noValidate
      onSubmit={(event) => {
        if (user) {
          tearOff(sheet.current)
          return handleSubmitWithAction(event)
        }
        event.preventDefault()
        signIn()
      }}
    >
      <div className='relative isolate'>
        {/* The next two sheets of the pad */}
        <span className='absolute inset-0 -z-1 rotate-[2.4deg]'>
          <PadPaper depth={2} nextId={nextId} />
        </span>
        <span className='absolute inset-0 -z-1 rotate-[0.9deg]'>
          <PadPaper depth={1} nextId={nextId} />
        </span>
        <div
          className='on-paper relative isolate grid -rotate-[1.2deg] gap-3 px-5 pt-9 pb-4 outline-1 outline-transparent transition-[rotate,outline-color] duration-300 ease-out-strong focus-within:rotate-0 hover:rotate-0 has-[textarea:focus-visible]:outline-ring/50'
          ref={sheet}
        >
          <PadPaper depth={0} nextId={nextId} />
          <textarea
            aria-describedby='guestbook-status'
            aria-invalid={!!errors.message}
            aria-label='Message'
            className={cn(
              handwriting(message),
              'field-sizing-content block min-h-22 w-full resize-none bg-transparent caret-primary outline-none placeholder:text-muted-foreground disabled:opacity-60'
            )}
            maxLength={GUESTBOOK_MESSAGE_MAX_LENGTH}
            onKeyDown={(event) => {
              if (isSendShortcut(event)) {
                event.preventDefault()
                if (!isExecuting) {
                  event.currentTarget.form?.requestSubmit()
                }
              }
            }}
            placeholder='Say hello…'
            readOnly={isExecuting}
            {...form.register('message', {
              onChange: () => {
                if (action.hasErrored) {
                  action.reset()
                }
              },
            })}
          />
          <div>
            <SignaturePad
              defaultValue={form.getValues('signature')}
              disabled={isExecuting}
              key={sheetNumber}
              onChange={(dataUrl) => form.setValue('signature', dataUrl)}
              onClear={() => form.setValue('signature', undefined)}
            />
            {user ? (
              <p className='wrap-anywhere font-hand text-xl leading-6'>
                {user.name}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <div className='mt-6 flex min-h-10 items-start justify-between gap-4'>
        <p
          className={cn(
            'flex min-h-10 items-center text-balance font-hand text-xl leading-6',
            error ? 'text-destructive' : 'text-muted-foreground'
          )}
          id='guestbook-status'
          role='status'
        >
          {error ?? (left <= COUNTDOWN_FROM ? `${left} left` : null)}
          {action.hasSucceeded && !error ? (
            <span className='sr-only'>Posted</span>
          ) : null}
        </p>
        <Button
          aria-keyshortcuts='Meta+Enter Control+Enter'
          className='h-10 shrink-0'
          disabled={isExecuting}
          focusableWhenDisabled
          type='submit'
        >
          {isExecuting ? (
            <Icons.spinner className='size-4 animate-spin' />
          ) : null}
          {user ? (
            'Stick on wall'
          ) : (
            <>
              <span>Sign in to post</span>
              <Icons.arrowRight
                className='icon-arrow-button size-4'
                data-icon='inline-end'
              />
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
