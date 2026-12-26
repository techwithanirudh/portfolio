import { createSearchAPI } from 'fumadocs-core/search/server'
import { getTaggedPages } from '@/lib/source'

export const { GET } = createSearchAPI('advanced', {
  indexes: getTaggedPages().map(({ page, tag }) => ({
    description: page.data.description,
    id: page.url,
    structuredData: page.data.structuredData,
    tag,
    title: page.data.title,
    url: page.url,
  })),
})
