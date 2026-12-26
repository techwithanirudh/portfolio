import { useEffect, useSyncExternalStore } from 'react'
import { useMediaQuery } from 'usehooks-ts'

let pageSimbaCount = 0
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const emit = () => {
  for (const listener of listeners) {
    listener()
  }
}

export const useClaimPageSimba = () => {
  useEffect(() => {
    pageSimbaCount += 1
    emit()
    return () => {
      pageSimbaCount -= 1
      emit()
    }
  }, [])
}

export const usePageSimba = () =>
  useSyncExternalStore(
    subscribe,
    () => pageSimbaCount > 0,
    () => false
  )

/**
 * The trigger steps aside for a page's own Simba while the panel is closed, and
 * for the expanded panel unless he keeps his corner. He does when there is room
 * for his 88px box beside its 720px column. The trigger's min-[1000px] stacking
 * class matches this query
 */
export const useTriggerSpot = ({
  expanded,
  open,
}: {
  expanded: boolean
  open: boolean
}) => {
  const pageSimba = usePageSimba()
  const wide = useMediaQuery('(min-width: 1000px)')
  const gutter = open && expanded && wide
  const away = ((pageSimba && !open) || (open && expanded)) && !gutter
  return { away, gutter }
}
