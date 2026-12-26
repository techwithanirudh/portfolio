import Image from 'next/image'
import type { ThemedImage } from '@/types/themed-image'

const SIZE = 46

export function Logo({ logo }: { logo: ThemedImage }) {
  if (typeof logo === 'string') {
    return (
      <div
        className='relative overflow-hidden'
        style={{ height: SIZE, width: SIZE }}
      >
        <Image
          alt=''
          className='rounded-lg object-contain'
          fill
          sizes={`${SIZE}px`}
          src={logo}
        />
      </div>
    )
  }

  return (
    <div
      className='relative overflow-hidden'
      style={{ height: SIZE, width: SIZE }}
    >
      <Image
        alt=''
        className='rounded object-contain dark:hidden'
        fill
        sizes={`${SIZE}px`}
        src={logo.light}
      />
      <Image
        alt=''
        className='hidden rounded object-contain dark:block'
        fill
        sizes={`${SIZE}px`}
        src={logo.dark}
      />
    </div>
  )
}
