'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from '@/lib/toast'
import { GuestbookEntrySchema } from '@/lib/validators/guestbook'
import type { GuestbookEntryItem } from '@/types/guestbook'
import { handwriting } from '../handwriting'
import { GuestbookReactions } from '../reactions'
import { EntryByline } from './byline'
import { EntryCardActions } from './card-actions'
import { ConfirmDialog } from './confirm-dialog'
import { EntryEditForm } from './edit-form'
import { Note } from './note'
import { Signature } from './signature'
import { useEntryActions } from './use-entry-actions'

interface GuestbookEntryCardProps {
  currentUserId: string | null
  entry: GuestbookEntryItem
  isAdmin: boolean
}

export const GuestbookEntryCard = ({
  entry,
  currentUserId,
  isAdmin,
}: GuestbookEntryCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draftMessage, setDraftMessage] = useState(entry.message)
  const [isBanModalOpen, setIsBanModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const closeEditor = () => {
    restoreFocus.current = true
    setIsEditing(false)
  }

  const { ban, edit, isBusy, remove } = useEntryActions(entry, {
    closeBanModal: () => setIsBanModalOpen(false),
    closeDeleteModal: () => setIsDeleteModalOpen(false),
    closeEditor,
  })

  const canEdit = !!currentUserId && (isAdmin || currentUserId === entry.userId)
  const canBan =
    isAdmin && entry.role !== 'admin' && currentUserId !== entry.userId

  const startEditing = () => {
    setIsEditing(true)
    setDraftMessage(entry.message)
  }

  useEffect(() => {
    if (isEditing || !restoreFocus.current) {
      return
    }
    restoreFocus.current = false
    cardRef.current
      ?.querySelector<HTMLButtonElement>('button[aria-label="Edit entry"]')
      ?.focus()
  }, [isEditing])

  const submitEdit = () => {
    const { message, id } = entry

    const trimmedMessage = draftMessage.trim()
    const originalMessage = message.trim()

    const validation = GuestbookEntrySchema.safeParse({
      message: trimmedMessage,
    })

    if (!validation.success) {
      toast.error(
        validation.error.issues[0]?.message ??
          'Check your message and try again.'
      )
      return
    }

    if (trimmedMessage === originalMessage) {
      toast.error('No changes to save')
      closeEditor()
      return
    }

    edit.execute({ entryId: id, message: trimmedMessage })
  }

  const deleteEntry = () => {
    remove.execute({ entryId: entry.id })
  }

  const banUser = () => {
    setIsEditing(false)
    ban.execute({
      action: entry.banned ? 'unban' : 'ban',
      userId: entry.userId,
    })
  }

  return (
    <Note ref={cardRef} seed={entry.id}>
      {isEditing ? (
        <EntryEditForm
          draft={draftMessage}
          isBusy={isBusy}
          isSaving={edit.isExecuting}
          onCancel={closeEditor}
          onChange={setDraftMessage}
          onSave={submitEdit}
        />
      ) : (
        <p className={handwriting(entry.message)}>{entry.message}</p>
      )}
      <div>
        <div className='flex items-end justify-between gap-2'>
          <EntryByline entry={entry} />
          {entry.signature ? (
            <Signature name={entry.name} src={entry.signature} />
          ) : null}
        </div>
        {isEditing ? (
          <div className='h-4' />
        ) : (
          <GuestbookReactions
            canReact={!!currentUserId}
            entryId={entry.id}
            reactions={entry.reactions}
          />
        )}
      </div>
      <EntryCardActions
        canBan={canBan}
        canEdit={canEdit}
        isBanned={entry.banned}
        isBusy={isBusy}
        isEditing={isEditing}
        onBanModalOpen={() => setIsBanModalOpen(true)}
        onDeleteModalOpen={() => setIsDeleteModalOpen(true)}
        onEdit={startEditing}
      />
      <ConfirmDialog
        busyLabel={entry.banned ? 'Unbanning…' : 'Banning…'}
        confirmLabel={entry.banned ? 'Unban user' : 'Ban user'}
        description={
          entry.banned
            ? `This will allow ${entry.name} to sign in again.`
            : `This will sign ${entry.name} out and block future sign-ins.`
        }
        isBusy={isBusy}
        isOpen={isBanModalOpen}
        onConfirm={banUser}
        onOpenChange={setIsBanModalOpen}
        title={entry.banned ? 'Unban user?' : 'Ban user?'}
        variant={entry.banned ? 'outline' : 'destructive'}
      />
      <ConfirmDialog
        busyLabel='Deleting…'
        confirmLabel='Delete entry'
        description={`This permanently deletes ${entry.name}'s entry. You can't undo this.`}
        isBusy={isBusy}
        isOpen={isDeleteModalOpen}
        onConfirm={deleteEntry}
        onOpenChange={setIsDeleteModalOpen}
        title='Delete entry?'
      />
    </Note>
  )
}
