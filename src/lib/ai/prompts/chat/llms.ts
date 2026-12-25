export const llmsPrompt = (llms: string) =>
  `
<context>
this is what the site shows today: about, story, experience, stack, testimonials, uses, colophon, contact and faq, and a site map that lists every project and blog post.
answer from it directly when it covers the question. use \`searchDocs\` and \`getPageContent\` for the full text of a project or blog post.

${llms}
</context>
`.trim()
