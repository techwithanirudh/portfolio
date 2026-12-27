const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
  year: 'numeric',
})

const longDateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
  year: 'numeric',
})

const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  timeZone: 'UTC',
  year: 'numeric',
})

export const formatDate = (date: Date | string | number) =>
  dateFormatter.format(new Date(date))

/** "February 5, 2025", for a post's own header */
export const formatLongDate = (date: Date | string | number) =>
  longDateFormatter.format(new Date(date))

/** "February 2025" */
export const formatMonth = (date: Date | string | number) =>
  monthFormatter.format(new Date(date))
