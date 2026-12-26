import { getSiteMapText } from '@/app/(llms)/utils/site-pages'
import { getSiteText } from '@/app/(llms)/utils/site-text'
import { description, owner } from '@/constants/site'

export async function getAssistantContext() {
  return `# ${owner}
> ${description}

${await getSiteText()}
${getSiteMapText()}`
}
