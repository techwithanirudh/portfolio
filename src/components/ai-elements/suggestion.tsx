'use client'

import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type SuggestionsProps = ComponentProps<'div'>

export const Suggestions = ({ className, ...props }: SuggestionsProps) => (
  <div
    className={cn('dashed-stack flex shrink-0 flex-col', className)}
    {...props}
  />
)

type SuggestionProps = Omit<ComponentProps<'button'>, 'onClick'> & {
  suggestion: string
  onClick: (suggestion: string) => void
}

export const Suggestion = ({
  className,
  suggestion,
  onClick,
  ...props
}: SuggestionProps) => (
  <button
    className={cn(
      'flex items-center gap-2.5 px-3 py-2.5 text-left text-foreground text-sm transition-colors hover:bg-card focus-visible:bg-card focus-visible:-outline-offset-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground',
      className
    )}
    onClick={() => onClick(suggestion)}
    type='button'
    {...props}
  />
)
