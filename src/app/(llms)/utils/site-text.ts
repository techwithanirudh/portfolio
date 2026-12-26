import { markdownPages } from './markdown-pages'

export async function getSiteText() {
  const texts = await Promise.all(markdownPages.map((page) => page.getText()))

  return texts.filter(Boolean).join('\n')
}
