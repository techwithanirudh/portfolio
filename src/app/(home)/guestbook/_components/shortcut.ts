import type { KeyboardEvent } from 'react'

/** Cmd+Enter or Ctrl+Enter sends what's written, since Enter alone is a new line */
export const isSendShortcut = ({
  ctrlKey,
  key,
  metaKey,
  nativeEvent,
  repeat,
}: KeyboardEvent) =>
  key === 'Enter' && (metaKey || ctrlKey) && !repeat && !nativeEvent.isComposing
