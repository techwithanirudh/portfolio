import type { Metadata } from 'next'
import { Hero } from '@/app/(home)/blog/_components/hero'
import { PostIndex } from '@/app/(home)/blog/_components/post-index'
import { tagPath } from '@/components/features/blog/tag-path'
import { TagJsonLd } from '@/components/json-ld'
import { createMetadata } from '@/lib/metadata'
import { getPostsByTag, getTags } from '@/lib/source'

export const dynamicParams = false

interface Props {
  params: Promise<{ tag: string }>
}

export default async function Page(props: Props) {
  const { tag } = await props.params
  const posts = getPostsByTag(tag)

  return (
    <>
      <Hero
        description={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`}
        title={tag}
      />
      <PostIndex activeTag={tag} posts={posts} />
      <TagJsonLd tag={tag} />
    </>
  )
}

export const generateStaticParams = () => getTags().map((tag) => ({ tag }))

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { tag } = await props.params
  const canonicalUrl = tagPath(tag)

  return createMetadata({
    alternates: {
      canonical: canonicalUrl,
    },
    description: `Blog posts tagged ${tag}, grouped by year.`,
    openGraph: {
      url: canonicalUrl,
    },
    title: `${tag} posts`,
  })
}
