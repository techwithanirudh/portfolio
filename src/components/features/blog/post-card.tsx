import Link from 'next/link'
import { BlurImage } from '@/components/blur-image'
import { Icons } from '@/components/icons/icons'
import { formatDate } from '@/lib/format-date'
import type { BlogPage } from '@/lib/source'

/** Matches the cards on the projects page */
export const PostCard = ({ post }: { post: BlogPage }) => {
  const { date, description, image, tags = [], title } = post.data

  return (
    <Link
      className='group flex h-full flex-col gap-4 bg-card/60 p-6 transition-colors hover:bg-card focus-visible:-outline-offset-2'
      href={post.url}
    >
      <div className='relative aspect-video w-full overflow-hidden rounded-md bg-muted/60 outline outline-black/10 -outline-offset-1 transition-transform group-hover:scale-102 dark:outline-white/10'>
        {image && (
          <BlurImage
            alt=''
            className='absolute inset-0'
            fill
            imageClassName='object-cover'
            sizes='(min-width: 1024px) 600px, 100vw'
            src={image}
          />
        )}
      </div>
      <div className='flex flex-1 flex-col gap-1'>
        <h2 className='text-pretty font-medium text-lg'>{title}</h2>
        <p className='text-pretty text-muted-foreground'>{description}</p>
      </div>
      <span className='flex items-center gap-2 text-muted-foreground text-sm'>
        <span>
          <time dateTime={date.toISOString().slice(0, 10)}>
            {formatDate(date)}
          </time>
          {tags.slice(0, 2).map((tag) => ` · ${tag}`)}
        </span>
        <Icons.arrowRight className='icon-arrow ml-auto size-4 transition-colors group-hover:text-foreground' />
      </span>
    </Link>
  )
}
