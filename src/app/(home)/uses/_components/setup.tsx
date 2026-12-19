import { Desk } from './desk'

export function Setup() {
  return (
    <div>
      <div className='border-border border-b border-dashed p-6'>
        <p className='text-muted-foreground'>
          My desk, and the gear I use every day. The lights and the keyboard
          work.
        </p>
      </div>
      <Desk />
    </div>
  )
}
