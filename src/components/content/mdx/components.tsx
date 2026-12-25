import { Step, Steps } from 'fumadocs-ui/components/steps'
import defaultMdxComponents from 'fumadocs-ui/mdx'
import type { MDXComponents } from 'mdx/types'
// Math only renders inside MDX, so its styles and 20 font faces load with it
// rather than blocking every page
import 'katex/dist/katex.css'
import { VideoPlayer } from '@/components/ui/video-player'
import { Compare } from './compare'
import { FramedImage, type FramedImageProps } from './embed'
import { GithubRepo } from './github-repo'
import { Heading } from './heading'
import { LinkPreviewAnchor } from './link-preview'
import { Mermaid } from './mermaid'
import { Screen, Screens } from './screens'
import { Term } from './term'
import { ZenixDemo } from './zenix-demo'

export const mdxComponents: MDXComponents = {
  ...defaultMdxComponents,
  a: LinkPreviewAnchor,
  Compare,
  GithubRepo,
  h1: (props) => <Heading as='h1' {...props} />,
  h2: (props) => <Heading as='h2' {...props} />,
  h3: (props) => <Heading as='h3' {...props} />,
  h4: (props) => <Heading as='h4' {...props} />,
  h5: (props) => <Heading as='h5' {...props} />,
  h6: (props) => <Heading as='h6' {...props} />,
  // MDX types `img` as a plain <img>, but fumadocs' remark-image passes
  // next/image props (a static import or a sized URL)
  img: (props) => <FramedImage {...(props as FramedImageProps)} />,
  Mermaid,
  Screen,
  Screens,
  Step,
  Steps,
  Term,
  VideoPlayer,
  ZenixDemo,
}
