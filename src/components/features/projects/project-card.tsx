'use client'

import Link from 'next/link'
import { ViewTransition } from 'react'
import { BlurImage } from '@/components/blur-image'
import { Icons } from '@/components/icons/icons'
import { preloadCover } from './cover'
import { projectTransitionName, projectTransitionShare } from './transition'

interface ProjectCardProps {
  description: string
  image?: string
  title: string
  transitionName: string
  url: string
}

export const ProjectCard = ({
  title,
  description,
  image,
  transitionName,
  url,
}: ProjectCardProps) => {
  const sharedName = (part: Parameters<typeof projectTransitionName>[1]) =>
    projectTransitionName(transitionName, part)

  return (
    <Link
      className='group flex h-full flex-col gap-5 bg-card/60 px-6 py-8 transition-colors hover:bg-card focus-visible:-outline-offset-2'
      href={url}
      onFocus={() => image && preloadCover(image, title)}
      onPointerEnter={() => image && preloadCover(image, title)}
      transitionTypes={['project-card']}
    >
      {image && (
        <ViewTransition
          name={sharedName('image')}
          share={projectTransitionShare}
        >
          <BlurImage
            alt={title}
            className='relative aspect-2/1 w-full overflow-hidden rounded-lg bg-background outline outline-black/10 -outline-offset-1 transition-transform group-hover:scale-102 sm:aspect-video dark:outline-white/10'
            fill
            imageClassName='object-cover'
            sizes='(min-width: 768px) 50vw, 100vw'
            src={image}
          />
        </ViewTransition>
      )}
      <div className='flex flex-1 flex-col gap-4'>
        <div className='flex flex-1 flex-col gap-2'>
          <ViewTransition
            name={sharedName('title')}
            share={projectTransitionShare}
          >
            <h2 className='font-medium text-lg md:text-xl'>{title}</h2>
          </ViewTransition>
          <ViewTransition
            name={sharedName('description')}
            share={projectTransitionShare}
          >
            <p className='line-clamp-2 text-pretty text-muted-foreground text-sm sm:line-clamp-3'>
              {description}
            </p>
          </ViewTransition>
        </div>
        <span className='inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors group-hover:text-foreground'>
          View case study
          <Icons.arrowRight className='icon-arrow size-4' />
        </span>
      </div>
    </Link>
  )
}
