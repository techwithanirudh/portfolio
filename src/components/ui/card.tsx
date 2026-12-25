import { cva, type VariantProps } from 'class-variance-authority'
import type * as React from 'react'

import { cn } from '@/lib/utils'

const cardVariants = cva(
  'group/card flex flex-col overflow-hidden border border-border border-dashed bg-card text-card-foreground text-sm has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
  {
    variants: {
      variant: {
        default: 'gap-6 rounded-xl py-6',
        flat: 'gap-0 rounded-none py-0',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

function Card({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof cardVariants>) {
  return (
    <div
      className={cn(cardVariants({ variant, className }))}
      data-slot='card'
      data-variant={variant}
      {...props}
    />
  )
}

export { Card }
