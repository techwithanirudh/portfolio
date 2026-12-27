'use client'

import { useState } from 'react'

const createHistory = <T>() => {
  let entries: T[] = []
  let index = -1

  return {
    canUndo: () => index >= 0,
    clear: () => {
      entries = []
      index = -1
    },
    push: (value: T) => {
      entries = [...entries.slice(0, index + 1), value]
      index = entries.length - 1
    },
    undo: (): T | undefined => {
      if (index < 0) {
        return
      }
      index -= 1
      return entries[index]
    },
  }
}

/** Undo history that doesn't rerender. The same object on every render */
export const useRefHistory = <T>() => {
  const [history] = useState(createHistory<T>)
  return history
}
