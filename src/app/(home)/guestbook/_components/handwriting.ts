const SHOUT_LENGTH = 16
const LINE_LENGTH = 60

const sizeFor = (message: string) => {
  if (message.length > LINE_LENGTH || message.includes('\n')) {
    return 'text-[1.3125rem] leading-[1.35]'
  }
  return message.length > SHOUT_LENGTH
    ? 'text-balance text-[1.75rem] leading-[1.2]'
    : 'text-[2.5rem] leading-[1.1]'
}

/** The fewer the words, the bigger they are written */
export const handwriting = (message: string) =>
  `wrap-anywhere whitespace-pre-line font-hand text-foreground/90 ${sizeFor(message)}`
