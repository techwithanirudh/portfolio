'use client'

import { m } from 'motion/react'
import Image from 'next/image'
import { Icons } from '@/components/icons/icons'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

const SIGN = { delay: 0.25, duration: 1.5, ease: 'easeInOut' } as const

/**
 * Signs itself when it comes into view. Signatures are saved as images, not
 * strokes, so a pen sweeps across and uncovers the ink behind it
 */
export const Signature = ({ name, src }: { name: string; src: string }) => {
  const reducedMotion = useReducedMotion()
  const image = (
    <Image
      alt={`Signature by ${name}`}
      className='h-[63px] w-[140px] object-contain dark:invert'
      draggable={false}
      height={63}
      src={src}
      unoptimized
      width={140}
    />
  )

  if (reducedMotion) {
    return image
  }

  return (
    <m.div
      className='relative h-[63px] w-[140px]'
      initial='blank'
      viewport={{ amount: 0.8, once: true }}
      whileInView='signed'
    >
      <m.div
        transition={SIGN}
        variants={{
          blank: { clipPath: 'inset(0 100% 0 0)' },
          signed: { clipPath: 'inset(0 0% 0 0)' },
        }}
      >
        {image}
      </m.div>
      <m.span
        aria-hidden
        className='absolute top-1/2 left-0 text-muted-foreground'
        transition={{
          ...SIGN,
          opacity: { ...SIGN, times: [0, 0.05, 0.92, 1] },
        }}
        variants={{
          blank: { opacity: 0, x: 0, y: -16 },
          signed: {
            opacity: [0, 1, 1, 0],
            x: 140,
            y: [-16, -30, -12, -32, -14, -26, -16],
          },
        }}
      >
        <Icons.pencil className='size-4' />
      </m.span>
    </m.div>
  )
}
