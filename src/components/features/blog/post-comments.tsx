'use client'

import dynamic from 'next/dynamic'
import { useIntersectionObserver } from 'usehooks-ts'
import { useSignInModal } from '@/components/features/auth/sign-in-modal'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

// The comment widget ships a whole editor plus highlight.js (about 200KB
// gzipped), so it only loads once the end of the post is two screens away
const Comments = dynamic(
  () => import('@fuma-comment/react').then((mod) => mod.Comments),
  { loading: () => <CommentsSkeleton />, ssr: false }
)

// The form's 86px, then the first comment, in the widget's own positions
const CommentsSkeleton = () => (
  <div
    className='border-border border-t border-dashed'
    data-slot='comments-skeleton'
    role='status'
  >
    <span className='sr-only'>Loading comments</span>
    <div className='h-21.5 bg-card p-4'>
      <Skeleton className='h-4 w-32' />
    </div>
    <div className='flex gap-2 p-4'>
      <Skeleton className='size-8 rounded-full' />
      <div className='flex flex-col gap-2 pt-1'>
        <Skeleton className='h-3.5 w-40' />
        <Skeleton className='h-3.5 w-24' />
      </div>
    </div>
  </div>
)

// min-h-59 (236px) is the form plus one comment, which is what both posts
// load, so the footer doesn't jump when the widget arrives
export function PostComments({
  slug,
  className,
}: {
  slug: string
  className?: string
}) {
  const { openSignIn } = useSignInModal()
  const { ref, isIntersecting } = useIntersectionObserver({
    freezeOnceVisible: true,
    rootMargin: '200% 0px',
  })

  return (
    <div className='min-h-59' ref={ref}>
      {isIntersecting ? (
        <Comments
          auth={{
            signIn: () => {
              openSignIn(`/blog/${slug}`)
            },
            type: 'api',
          }}
          // The form's toolbar is 40px with the 32px sign in button but 36px with the send button
          // shown while the widget checks the session; min-h-10 keeps 40px so nothing shifts.
          // The full-width replies button gets an inset ring, since the widget clips an outer one
          className={cn(
            'w-full [&>div:first-child>form>div>div:last-child]:min-h-10 [&>div:first-child>form>div>p]:mb-10 [&_button.w-full:focus-visible]:ring-1 [&_button.w-full:focus-visible]:ring-inset',
            className
          )}
          page={slug}
        />
      ) : (
        <CommentsSkeleton />
      )}
    </div>
  )
}
