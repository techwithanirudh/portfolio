import { z } from 'zod'

const KEY = 'guestbook-draft'

const DraftSchema = z.object({
  message: z.string(),
  signature: z.string().optional(),
})

type Draft = z.infer<typeof DraftSchema>

/** Keeps what was written while its author is away signing in */
export const saveDraft = (draft: Draft) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // Storage can be blocked or full. Posting still works without the draft
  }
}

export const readDraft = (): Draft | null => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    return DraftSchema.safeParse(saved).data ?? null
  } catch {
    return null
  }
}

export const dropDraft = () => {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // Storage can be blocked or full. Posting still works without the draft
  }
}
