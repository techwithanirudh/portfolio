import { type BlogPage, getPosts } from './blog'
import { getProjectPages, type ProjectPage } from './projects'

export interface PageEntry {
  description?: string
  tag: 'blog' | 'projects'
  title: string
  url: string
}

export const getTaggedPages = (): {
  page: BlogPage | ProjectPage
  tag: PageEntry['tag']
}[] => [
  ...getPosts().map((page) => ({ page, tag: 'blog' as const })),
  ...getProjectPages().map((page) => ({ page, tag: 'projects' as const })),
]

export const getPageEntries = (): PageEntry[] =>
  getTaggedPages().map(({ page, tag }) => ({
    description: page.data.description,
    tag,
    title: page.data.title,
    url: page.url,
  }))
