import type { Metadata } from 'next'
import { unstable_rethrow } from 'next/navigation'
import { Suspense } from 'react'
import { WebPageJsonLd } from '@/components/json-ld'
import { Section } from '@/components/layout/sections'
import { SectionHeader } from '@/components/layout/sections/header'
import { TitleDot } from '@/components/layout/sections/hero'
import {
  SplitSection,
  SplitSectionContent,
  SplitSectionSidebar,
} from '@/components/layout/sections/split'
import { ViewAnimation } from '@/components/view-animation'
import { pages } from '@/constants/pages'
import { createMetadata } from '@/lib/metadata'
import { getSession } from '@/server/auth'
import { getGuestbookEntries } from '@/server/db/queries/guestbook'
import {
  GuestbookEntries,
  GuestbookEntriesError,
  GuestbookEntriesLoading,
} from './_components/entries'
import { GuestbookForm } from './_components/form'

const loadEntries = async () => {
  const session = await getSession()
  const currentUserId = session?.user.id ?? null
  const isAdmin = session?.user.role === 'admin'
  const entries = await getGuestbookEntries(currentUserId)
  return { currentUserId, entries, isAdmin }
}

type LoadedEntries = Awaited<ReturnType<typeof loadEntries>> | null

async function GuestbookEntriesSection({
  loading,
}: {
  loading: Promise<LoadedEntries>
}) {
  const result = await loading
  return result ? <GuestbookEntries {...result} /> : <GuestbookEntriesError />
}

export default async function GuestbookPage() {
  const session = await getSession().catch((error: unknown) => {
    unstable_rethrow(error)
    return null
  })
  const loading: Promise<LoadedEntries> = loadEntries().catch(
    (error: unknown) => {
      unstable_rethrow(error)
      console.error('Failed to load guestbook entries', error)
      return null
    }
  )
  const nextId = loading.then(
    (result) => Math.max(0, ...(result?.entries ?? []).map(({ id }) => id)) + 1
  )

  return (
    <>
      <SplitSection>
        <SplitSectionSidebar className='px-6 py-14'>
          <SectionHeader
            as='h1'
            description='Share a quick hello, a thought about the work, or a suggestion.'
            title={
              <>
                Guestbook
                <TitleDot />
              </>
            }
          />
        </SplitSectionSidebar>

        <SplitSectionContent
          className='flex w-full items-center px-6 py-14'
          inset
        >
          <ViewAnimation className='w-full' delay={0.1}>
            <GuestbookForm
              initialUser={session?.user ?? null}
              nextId={nextId}
            />
          </ViewAnimation>
        </SplitSectionContent>
      </SplitSection>
      <Section className='p-6'>
        <ViewAnimation delay={0.1}>
          <h2 className='font-medium text-xl'>Recent entries</h2>
        </ViewAnimation>
      </Section>
      <Section fill>
        <Suspense fallback={<GuestbookEntriesLoading />}>
          <GuestbookEntriesSection loading={loading} />
        </Suspense>
      </Section>
      <WebPageJsonLd
        description={pages.guestbook.description}
        path={pages.guestbook.path}
        title={pages.guestbook.title}
      />
    </>
  )
}

export const metadata: Metadata = createMetadata({
  alternates: { canonical: pages.guestbook.path },
  description: pages.guestbook.description,
  openGraph: { url: pages.guestbook.path },
  title: pages.guestbook.title,
})
