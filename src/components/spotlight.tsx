'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Long enough that a pointer crossing the text doesn't make it flicker */
const ENTER_MS = 90
const LEAVE_MS = 120
/** Outlasts the fade in spotlight.css */
const CLEANUP_MS = 400

const MARKS = [
  'data-lit',
  'data-lit-path',
  'data-lit-pop',
  'data-lit-text',
] as const

/** The link or glossary word under an event, if it sits in running text */
const findWord = (target: EventTarget | null) => {
  const word =
    target instanceof Element &&
    target.closest<HTMLElement>('[data-spotlight] :is(a[href], [data-term])')
  if (
    !word ||
    word.closest('.not-prose') ||
    !word.closest('p, li, blockquote, td')
  ) {
    return null
  }
  return word
}

/** Whatever else on the page points at the same place, such as its project card */
const findRelated = (word: HTMLElement, root: Element) => {
  const href = word.getAttribute('href')
  if (!href) {
    return []
  }
  return Array.from(
    root.querySelectorAll(`a[href="${CSS.escape(href)}"]`),
    (link) => {
      const card = link.closest('article')
      return card && !card.contains(word) ? card : link
    }
  )
}

const clearMarks = (state?: 'off') => {
  const selector = MARKS.slice(0, 2)
    .map((mark) => (state ? `[${mark}="${state}"]` : `[${mark}]`))
    .join()
  for (const element of document.querySelectorAll(selector)) {
    for (const mark of MARKS) {
      element.removeAttribute(mark)
    }
  }
}

const switchOff = () => {
  for (const mark of ['data-lit', 'data-lit-path']) {
    for (const element of document.querySelectorAll(`[${mark}="on"]`)) {
      element.setAttribute(mark, 'off')
    }
  }
}

const switchOn = (word: HTMLElement) => {
  const root = word.closest('main')
  if (!root) {
    return
  }
  switchOff()
  for (const lit of [word, ...findRelated(word, root)]) {
    lit.setAttribute('data-lit', 'on')
    for (
      let parent = lit.parentElement;
      parent && root.contains(parent);
      parent = parent.parentElement
    ) {
      parent.setAttribute('data-lit-path', 'on')
    }
    lit.closest('p, li, blockquote, td')?.setAttribute('data-lit-text', '')
  }
  // Tilting needs an inline-block, which would reflow a link that wraps
  if (word.getClientRects().length === 1) {
    word.setAttribute('data-lit-pop', '')
  }
}

/** Hovering a link or glossary word in running text fades the rest of the page */
export function Spotlight() {
  const pathname = usePathname()

  // biome-ignore lint/correctness/useExhaustiveDependencies: a click on the word leaves marks on whatever outlives the page
  useEffect(() => () => clearMarks(), [pathname])

  useEffect(() => {
    let current: HTMLElement | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    let cleanup: ReturnType<typeof setTimeout> | undefined

    const show = (word: HTMLElement | null) => {
      current = word
      clearTimeout(cleanup)
      if (word) {
        switchOn(word)
      } else {
        switchOff()
      }
      cleanup = setTimeout(() => clearMarks('off'), CLEANUP_MS)
    }

    // Its card is portaled away from the word, so the light stays on until
    // the card closes too
    const cards = new MutationObserver(() => {
      if (current && !current.matches('[data-popup-open], :hover')) {
        show(null)
      }
    })

    const aim = (word: HTMLElement | null) => {
      clearTimeout(timer)
      if (word === current) {
        return
      }
      timer = setTimeout(
        () => {
          if (!word && current?.matches('[data-popup-open]')) {
            return
          }
          cards.disconnect()
          show(word)
          if (word) {
            cards.observe(word, { attributeFilter: ['data-popup-open'] })
          }
        },
        word ? ENTER_MS : LEAVE_MS
      )
    }

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        aim(findWord(event.target))
      }
    }
    const onFocusIn = (event: FocusEvent) => {
      const word = findWord(event.target)
      aim(word?.matches(':focus-visible') ? word : null)
    }
    const onLeave = () => aim(null)

    document.addEventListener('pointerover', onPointerOver, { passive: true })
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      clearTimeout(timer)
      clearTimeout(cleanup)
      cards.disconnect()
      clearMarks()
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onLeave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return null
}
