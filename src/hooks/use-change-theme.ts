import { useSound } from '@web-kits/audio/react'
import { useTheme } from 'next-themes'
import { toggleOn } from '@/lib/audio/minimal'
import { MEDIA } from '@/lib/media'

export type Theme = 'dark' | 'light' | 'system'

const shouldSkipViewTransitionForBrowserTint = () =>
  window.matchMedia(MEDIA.coarsePointer).matches

/** Switches the theme with its sound, cross-fading the page where that's safe */
export function useChangeTheme() {
  const { resolvedTheme, setTheme } = useTheme()
  const playToggle = useSound(toggleOn)

  return async (next: Theme) => {
    playToggle()

    function update() {
      setTheme(next)
    }

    if (
      document.startViewTransition &&
      next !== resolvedTheme &&
      !shouldSkipViewTransitionForBrowserTint()
    ) {
      document.documentElement.style.viewTransitionName = 'theme-transition'
      try {
        await document.startViewTransition(update).finished
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== 'AbortError') {
          update()
        }
      } finally {
        document.documentElement.style.viewTransitionName = ''
      }
    } else {
      update()
    }
  }
}
