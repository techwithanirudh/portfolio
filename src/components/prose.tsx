import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Prose({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'prose prose-zinc dark:prose-invert prose-content max-w-none',
        className
      )}
      {...props}
    />
  )
}
