import { pages } from '@/constants/pages'
import { software } from '@/constants/portfolio/uses'
import { url } from '@/lib/url'

export function getUsesText() {
  return `# Uses
Route: ${url(pages.uses.path)}

${pages.uses.description}

## Software

${software.map((item) => `- ${item.name}: ${item.description} (${item.url})`).join('\n')}
`
}
