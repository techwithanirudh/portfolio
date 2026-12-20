import { pages } from '@/constants/pages'
import { software } from '@/constants/portfolio/uses'
import { url } from '@/lib/url'

const listItems = (
  items: { description?: string; name: string; url?: string }[]
) =>
  items
    .map(
      (item) =>
        `- ${item.name}${item.description ? `: ${item.description}` : ''}${item.url ? ` (${item.url})` : ''}`
    )
    .join('\n')

export function getUsesText() {
  return `# Uses
Route: ${url(pages.uses.path)}

${pages.uses.description}

## Software

${listItems(software)}
`
}
