import Link from 'next/link'
import { Icons } from '@/components/icons/icons'
import { formatDate } from '@/lib/format-date'
import type { BlogPage } from '@/lib/source'

/**
 * The mono `<time>` rail beside the text column is adapted from braydoncoyer.dev
 * by Braydon Coyer (no license, used with attribution):
 * https://github.com/braydoncoyer/braydoncoyer.dev/blob/v4/app/components/BlogPostList.tsx
 */
export const PostRow = ({ post }: { post: BlogPage }) => {
  const { date, description, title } = post.data

  return (
    <Link
      className='group grid wide:grid-cols-[7.5rem_minmax(0,1fr)] gap-x-6 gap-y-1.5 px-6 py-6 wide:py-8 transition-colors duration-150 hover:bg-card/80 focus-visible:bg-card/80'
      href={post.url}
    >
      <time
        className='font-mono text-muted-foreground text-xs tabular-nums leading-5 wide:leading-7'
        dateTime={date.toISOString().slice(0, 10)}
      >
        {formatDate(date)}
      </time>
      <div className='min-w-0'>
        <h3 className='flex items-center gap-2 text-pretty font-medium text-base wide:text-lg leading-6 wide:leading-7 tracking-tight transition-colors duration-150 group-hover:text-primary group-focus-visible:text-primary'>
          {title}
          <Icons.arrowRight
            aria-hidden
            className='size-4 shrink-0 -translate-x-1 opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
          />
        </h3>
        {description && (
          <p className='mt-1 line-clamp-2 wide:line-clamp-none max-w-[70ch] text-pretty text-muted-foreground text-sm wide:text-base leading-relaxed'>
            {description}
          </p>
        )}
      </div>
    </Link>
  )
}
