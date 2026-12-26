import { externalLinkProps } from '@/components/external-link'
import { Icons } from '@/components/icons/icons'
import { cn } from '@/lib/utils'
import type { SoftwareItem } from '@/types/uses'
import { Logo } from './logo'

// Matches the grid's column classes, so the last row fills up at every width
const COLUMN_STEPS = [
  { columns: 2, hidden: 'max-sm:hidden' },
  { columns: 4, hidden: 'sm:max-md:hidden' },
  { columns: 5, hidden: 'md:max-lg:hidden' },
  { columns: 8, hidden: 'lg:hidden' },
]

const CELL = 'border-border border-r border-b bg-card'

function EmptyCells({ itemCount }: { itemCount: number }) {
  const steps = COLUMN_STEPS.map(({ columns, hidden }) => ({
    empty: (columns - (itemCount % columns)) % columns,
    hidden,
  }))
  const count = Math.max(...steps.map(({ empty }) => empty))

  return Array.from({ length: count }, (_, index) => index).map((index) => (
    <div
      aria-hidden
      className={cn(
        CELL,
        steps.filter(({ empty }) => index >= empty).map(({ hidden }) => hidden)
      )}
      key={index}
    />
  ))
}

function AppIcon({ name, url, logo, featured }: SoftwareItem) {
  return (
    <a
      className='group flex flex-col items-center gap-2 bg-card/50 p-4 text-center no-underline transition-colors hover:bg-card/80 sm:gap-3 sm:p-6'
      href={url}
      {...externalLinkProps}
    >
      <div className='relative transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105'>
        <div
          className='grid size-20 place-items-center rounded-xl border-2 border-foreground/5 bg-muted'
          style={{
            boxShadow: '0px 2px 1.5px 0px rgba(165,174,184,0.32) inset',
          }}
        >
          <Logo logo={logo} />
        </div>
        {featured && (
          <div className='absolute -top-1 -right-1 rounded-full bg-primary p-1'>
            <Icons.featured className='size-3 text-primary-foreground' />
          </div>
        )}
      </div>
      <span className='text-muted-foreground text-sm'>{name}</span>
    </a>
  )
}

interface SoftwareGridProps {
  items: SoftwareItem[]
}

export function SoftwareGrid({ items }: SoftwareGridProps) {
  const sortedItems = items.toSorted(
    (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
  )

  return (
    <div className='overflow-hidden'>
      <div className='-mr-px -mb-px grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8'>
        {sortedItems.map((item) => (
          <div className={CELL} key={item.name}>
            <AppIcon {...item} />
          </div>
        ))}
        <EmptyCells itemCount={items.length} />
      </div>
    </div>
  )
}
