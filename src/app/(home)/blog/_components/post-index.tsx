import { PostCard } from '@/components/features/blog/post-card'
import { Section } from '@/components/layout/sections'
import { SearchRedirectInput } from '@/components/search-redirect-input'
import { ViewAnimation } from '@/components/view-animation'
import type { BlogPage } from '@/lib/source'
import { staggerDelay } from '@/lib/stagger'

export const PostIndex = ({ posts }: { posts: BlogPage[] }) => (
  <Section>
    <ViewAnimation>
      <SearchRedirectInput
        className='h-10 min-w-full rounded-none border-0 px-4 shadow-none ring-inset has-[[data-slot=input-group-control]:focus-visible]:ring-1 has-[[data-slot=input-group-control]:focus-visible]:ring-primary/60'
        placeholder='Search posts…'
        tag='blog'
      />
    </ViewAnimation>
    <div className='dashed-grid lg:dashed-grid-2 grid grid-cols-1 border-t border-dashed text-left lg:grid-cols-2'>
      {posts.map((post, index) => (
        <ViewAnimation delay={staggerDelay(index)} key={post.url}>
          <PostCard post={post} />
        </ViewAnimation>
      ))}
      {posts.length % 2 === 1 && (
        <div aria-hidden className='hidden bg-dashed lg:block' />
      )}
    </div>
  </Section>
)
