import { getAboutText } from './about'
import { getColophonText } from './colophon'
import { getContactText } from './contact'
import { getExperienceText } from './experience'
import { getStackText } from './stack'
import { getTestimonialsText } from './testimonials'
import { getUsesText } from './uses'

interface MarkdownPage {
  getText: () => string | Promise<string>
  name: string
  summary: string
  title: string
}

export const markdownPages: MarkdownPage[] = [
  {
    getText: getAboutText,
    name: 'about',
    summary: 'Quick facts, intro, story, location and social links',
    title: 'About',
  },
  {
    getText: getExperienceText,
    name: 'experience',
    summary: 'Every role so far, newest first',
    title: 'Experience',
  },
  {
    getText: getStackText,
    name: 'stack',
    summary: 'The tools I reach for most, by category',
    title: 'Stack',
  },
  {
    getText: getTestimonialsText,
    name: 'testimonials',
    summary: 'What people say about working with me',
    title: 'Testimonials',
  },
  {
    getText: getUsesText,
    name: 'uses',
    summary: 'Software I use',
    title: 'Uses',
  },
  {
    getText: getColophonText,
    name: 'colophon',
    summary: 'Technology, typography, design and attribution',
    title: 'Colophon',
  },
  {
    getText: getContactText,
    name: 'contact',
    summary: 'How to get in touch, plus the FAQ',
    title: 'Contact',
  },
]
