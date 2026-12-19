import { Skeleton } from '@/components/ui/skeleton'

export function GuestbookEntriesSkeleton() {
  return (
    <div className='grid flex-1 animate-delayed-show content-start items-start gap-x-7 gap-y-8 bg-dashed p-6 sm:grid-cols-2 sm:p-10 lg:grid-cols-3'>
      {['first', 'second', 'third', 'fourth', 'fifth', 'sixth'].map((item) => (
        <div
          className='grid gap-4 rounded-sm bg-card p-5 pt-8 shadow-sm'
          key={item}
        >
          <div className='space-y-1'>
            <Skeleton className='h-5 w-24' />
            <Skeleton className='h-4 w-32' />
          </div>
          <Skeleton className='h-6 w-4/5' />
          <Skeleton className='ml-auto h-[63px] w-[140px]' />
        </div>
      ))}
    </div>
  )
}
