import { z } from 'zod'

export const CONTACT_NAME_MAX_LENGTH = 80
export const CONTACT_MESSAGE_MIN_LENGTH = 30
export const CONTACT_MESSAGE_MAX_LENGTH = 5000

export const ContactSchema = z.object({
  email: z.email({
    error: 'Enter a valid email',
  }),
  message: z
    .string()
    .min(CONTACT_MESSAGE_MIN_LENGTH, {
      message: `At least ${CONTACT_MESSAGE_MIN_LENGTH} characters`,
    })
    .max(CONTACT_MESSAGE_MAX_LENGTH, {
      message: `At most ${CONTACT_MESSAGE_MAX_LENGTH.toLocaleString('en-US')} characters`,
    }),
  name: z
    .string()
    .min(2, {
      message: 'At least 2 characters',
    })
    .max(CONTACT_NAME_MAX_LENGTH, {
      message: `At most ${CONTACT_NAME_MAX_LENGTH} characters`,
    }),
})

export type Contact = z.infer<typeof ContactSchema>
