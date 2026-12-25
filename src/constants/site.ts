import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared'
import { githubUrl } from './config/github'

export const firstName = 'Anirudh'
export const lastName = 'Sriram'
export const owner = `${firstName} ${lastName}`
export const brandName = 'imanirudh'
export const xHandle = 'AnirudhWith'
export const email = 'hello@imanirudh.com'
export const description =
  'Design engineer and full-stack developer building web apps with Next.js, React, and TypeScript.'
export const tagline = 'Design engineer and full-stack developer.'

export const baseOptions: BaseLayoutProps = {
  githubUrl,
  nav: {
    title: brandName,
  },
}
