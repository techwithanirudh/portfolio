'use client'

import Link from 'next/link'
import { type ReactNode, ViewTransition } from 'react'
import { BlurImage } from '@/components/blur-image'
import { Icons } from '@/components/icons/icons'
import { cn } from '@/lib/utils'
import { CoverAct } from './acts'
import { preloadCover } from './cover'
import { projectTransitionName, projectTransitionShare } from './transition'

interface ProjectCardProps {
  description: string
  image?: string | null
  /** Replaces the "View case study" line, such as the year */
  meta?: string[]
  priority?: boolean
  /** Names the shared transitions and picks the cover's act. Left out where the card can sit beside the page's own copy, since two transitions can't share a name */
  slug?: string
  title: string
  url: string
}

const SharedTransition = ({
  children,
  name,
}: {
  children: ReactNode
  name: string | undefined
}) =>
  name ? (
    <ViewTransition name={name} share={projectTransitionShare}>
      {children}
    </ViewTransition>
  ) : (
    children
  )

export const ProjectCard = ({
  title,
  description,
  image,
  meta,
  priority = false,
  slug,
  url,
}: ProjectCardProps) => {
  const sharedName = (part: Parameters<typeof projectTransitionName>[1]) =>
    slug && projectTransitionName(slug, part)

  return (
    <Link
      className={cn(
        'group flex h-full flex-col gap-5 bg-card/60 px-6 py-8 transition-colors hover:bg-card focus-visible:-outline-offset-2'
      )}
      href={url}
      onFocus={() => image && preloadCover(image, title)}
      onPointerEnter={() => image && preloadCover(image, title)}
      transitionTypes={['project-card']}
    >
      {image && (
        <div className='relative rounded-lg transition-transform group-hover:scale-102'>
          <SharedTransition name={sharedName('image')}>
            <BlurImage
              alt={title}
              className='relative aspect-2/1 w-full overflow-hidden rounded-lg bg-background outline outline-black/10 -outline-offset-1 sm:aspect-video dark:outline-white/10'
              fill
              imageClassName='object-cover'
              loading={priority ? 'eager' : 'lazy'}
              sizes='(min-width: 768px) 50vw, 100vw'
              src={image}
            />
          </SharedTransition>
          {slug && <CoverAct slug={slug} />}
        </div>
      )}
      <div className='flex flex-1 flex-col gap-4'>
        <div className='flex flex-1 flex-col gap-2'>
          <SharedTransition name={sharedName('title')}>
            <h2 className={cn('font-medium text-lg md:text-xl')}>{title}</h2>
          </SharedTransition>
          <SharedTransition name={sharedName('description')}>
            <p
              className={cn(
                'line-clamp-2 text-pretty text-muted-foreground sm:line-clamp-3',
                meta ? 'text-base' : 'text-sm'
              )}
            >
              {description}
            </p>
          </SharedTransition>
        </div>
        {meta ? (
          <span className='flex items-center gap-2 text-muted-foreground text-sm'>
            {meta.join(' · ')}
            <Icons.arrowRight className='icon-arrow ml-auto size-4 transition-colors group-hover:text-foreground' />
          </span>
        ) : (
          <span className='inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors group-hover:text-foreground'>
            View case study
            <Icons.arrowRight className='icon-arrow size-4' />
          </span>
        )}
      </div>
    </Link>
  )
}
