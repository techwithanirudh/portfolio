import { socials } from '@/constants/navigation'
import { pages, sectionIds } from '@/constants/pages'
import { aboutIntro, heroIntro } from '@/constants/portfolio/intro'
import { profile } from '@/constants/portfolio/profile'
import { story } from '@/constants/portfolio/story'
import { description, owner } from '@/constants/site'
import { baseUrl } from '@/lib/metadata'
import { absoluteMarkdownLinks, url } from '@/lib/url'
import { getCommitHistoryText } from './github-commits'

export async function getAboutText() {
  const about = `# About
Route: ${url(pages.about.path)}

${description}

## Intro

${absoluteMarkdownLinks(heroIntro)}

${absoluteMarkdownLinks(aboutIntro.join(' '))}

## Story
Route: ${url(`${pages.about.path}#${sectionIds.story}`)}

${story.map((chapter) => `### ${chapter.title}${chapter.when ? ` (${chapter.when})` : ''}\n\n${absoluteMarkdownLinks(chapter.body)}`).join('\n\n')}

## Personal information

- Name: ${owner}
- Location: ${profile.location}
- Pronouns: ${profile.pronouns}
- Website: ${baseUrl.toString()}
- Resume: ${url(pages.resume.path)}

## Social links

${socials.map((item) => `- [${item.name}](${item.url})${item.description ? `: ${item.description}` : ''}`).join('\n')}
`

  return [about, await getCommitHistoryText()].filter(Boolean).join('\n')
}
