'use client'

import { useEffect, useRef, useState } from 'react'
import { useWebHaptics } from 'web-haptics/react'

export type CopyState = 'idle' | 'done' | 'error'

interface UseCopyToClipboardOptions {
  onCopyError?: (error: Error) => void
  onCopySuccess?: (text: string) => void
}

export function useCopyToClipboard({
  onCopySuccess,
  onCopyError,
}: UseCopyToClipboardOptions = {}) {
  const [state, setState] = useState<CopyState>('idle')
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current)
      }
    },
    []
  )

  const { trigger: haptic } = useWebHaptics()

  const copy = async (text: string) => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
    }

    try {
      await navigator.clipboard.writeText(text)

      setState('done')
      haptic('success')

      onCopySuccess?.(text)
    } catch (error) {
      setState('error')
      haptic('error')

      onCopyError?.(error instanceof Error ? error : new Error('Copy failed'))
    } finally {
      resetTimeoutRef.current = setTimeout(() => {
        setState('idle')
      }, 1500)
    }
  }

  return { copy, state } as const
}
