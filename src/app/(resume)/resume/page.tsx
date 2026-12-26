import type { Metadata } from 'next'
import { pages } from '@/constants/pages'
import { createMetadata } from '@/lib/metadata'
import { getResume } from '@/lib/resume'
import { PrintButton } from './print-button'

const linkClass =
  'text-primary underline-offset-2 hover:underline print:no-underline'

const ResumeSection = ({
  children,
  title,
}: {
  children: React.ReactNode
  title: string
}) => (
  <section className='break-inside-avoid-page'>
    <h2 className='mb-[1.25em] border-border border-b border-dashed pb-[0.5em] font-medium text-[1.25em] tracking-tight'>
      {title}
    </h2>
    {children}
  </section>
)

export default function ResumePage() {
  const resume = getResume()

  return (
    <main
      className='flex min-h-svh flex-col bg-background text-foreground print:block print:min-h-0 print:p-[0.55in]'
      data-resume
    >
      <div className='sticky top-0 z-10 border-border border-b border-dashed bg-background/80 backdrop-blur-sm print:hidden'>
        <div className='mx-auto flex h-14 max-w-4xl items-center justify-end border-border border-dashed px-6 sm:border-x'>
          <PrintButton />
        </div>
      </div>

      {/* Sized in em, so print shrinks the whole page from one font size */}
      <article className='mx-auto flex w-full max-w-4xl flex-1 flex-col gap-[3em] border-border border-dashed p-6 pb-28 text-[0.9375rem] leading-relaxed sm:border-x sm:p-14 md:pb-14 print:max-w-none print:border-0 print:p-0 print:text-[0.6875rem]'>
        <header className='flex flex-col gap-[0.75em]'>
          <div className='flex flex-wrap items-baseline justify-between gap-x-4'>
            <h1 className='font-heading font-medium text-[2.4em] leading-tight tracking-tight'>
              {resume.name}
            </h1>
            <span className='font-mono text-[0.85em] text-muted-foreground'>
              {resume.location}
            </span>
          </div>
          <p className='text-foreground/80'>{resume.description}</p>
          <ul className='flex flex-wrap gap-x-[1.25em] gap-y-[0.25em] text-[0.875em]'>
            {resume.links.map((link) => (
              <li key={link.url}>
                <a className={linkClass} href={link.url}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </header>

        <ResumeSection title='Experience'>
          <ol className='flex flex-col gap-[2em]'>
            {resume.experience.map((job) => (
              <li
                className='flex break-inside-avoid flex-col gap-[0.4em]'
                key={job.id}
              >
                <div className='flex flex-wrap items-baseline justify-between gap-x-4'>
                  <h3 className='font-medium'>
                    {job.title} ·{' '}
                    {job.companyUrl ? (
                      <a className={linkClass} href={job.companyUrl}>
                        {job.company}
                      </a>
                    ) : (
                      job.company
                    )}
                  </h3>
                  <span className='font-mono text-[0.8em] text-muted-foreground tabular-nums'>
                    {job.period}
                  </span>
                </div>
                {job.description && (
                  <p className='text-foreground/80'>{job.description}</p>
                )}
                {job.skills ? (
                  <p className='font-mono text-[0.8em] text-muted-foreground'>
                    {job.skills}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </ResumeSection>

        <ResumeSection title='Selected projects'>
          <ol className='grid gap-x-[2.5em] gap-y-[1.75em] sm:grid-cols-2 print:grid-cols-2'>
            {resume.projects.map((project) => (
              <li
                className='flex min-w-0 break-inside-avoid flex-col gap-[0.4em]'
                key={project.url}
              >
                <div className='flex items-baseline justify-between gap-2'>
                  <h3 className='font-medium'>
                    {project.href ? (
                      <a className={linkClass} href={project.href}>
                        {project.title}
                      </a>
                    ) : (
                      project.title
                    )}
                  </h3>
                  <span className='font-mono text-[0.8em] text-muted-foreground tabular-nums'>
                    {project.year}
                  </span>
                </div>
                <p className='line-clamp-2 text-pretty text-foreground/80'>
                  {project.description}
                </p>
              </li>
            ))}
          </ol>
        </ResumeSection>

        <ResumeSection title='Stack'>
          <dl className='grid grid-cols-[auto_1fr] items-baseline gap-x-[2em] gap-y-[0.6em]'>
            {resume.stack.map(([category, labels]) => (
              <div className='contents' key={category}>
                <dt className='font-mono text-[0.8em] text-muted-foreground'>
                  {category}
                </dt>
                <dd className='text-foreground/80'>{labels.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </ResumeSection>
      </article>
    </main>
  )
}

export const metadata: Metadata = createMetadata({
  alternates: { canonical: pages.resume.path },
  description: pages.resume.description,
  openGraph: { url: pages.resume.path },
  title: pages.resume.title,
})
