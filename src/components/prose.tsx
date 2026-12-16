import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cn } from '@/lib/utils'

export function Prose({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>) {
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn(
          'prose prose-zinc dark:prose-invert prose-content max-w-none',
          className
        ),
        'data-spotlight': '',
      } as useRender.ComponentProps<'div'>,
      props
    ),
    render,
    state: { slot: 'prose' },
  })
}
