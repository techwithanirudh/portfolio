import type { ReactNode } from 'react'
import { TextSelectionPopup } from '@/components/features/assistant/text-selection-popup'
import { SiteShell } from '@/components/layout/site-shell'
import { Spotlight } from '@/components/spotlight'

const Layout = ({ children }: { children: ReactNode }) => (
  <SiteShell>
    {children}
    <TextSelectionPopup />
    <Spotlight />
  </SiteShell>
)

export default Layout
