'use client'

import { m } from 'motion/react'
import Image from 'next/image'
import { IMAGE_QUALITY } from '@/components/blur-image'
import { useSteps } from './use-steps'

const shot = (file: string) => `/images/projects/coolify_tweaks/${file}.webp`

const LOOKS = [
  { label: 'Stock Coolify', src: shot('dashboard-before') },
  { label: 'Coolify Tweaks', src: shot('dashboard-after') },
  { label: 'Bubblegum theme', src: shot('theme-bubblegum-light') },
  { label: 'Claude theme', src: shot('theme-claude-dark') },
]
const DELAYS = [250, 1300, 1500, 1500]

/** Wipes the dashboard from stock through the real themes */
export default function CoolifyAct() {
  const step = useSteps(DELAYS)
  const label = LOOKS[step - 1]?.label

  return (
    <>
      {LOOKS.map(({ src }, index) => (
        <m.div
          animate={{
            clipPath: index < step ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
          }}
          className='absolute inset-0'
          initial={false}
          key={src}
          transition={{ duration: 0.7, ease: [0.77, 0, 0.175, 1] }}
        >
          <Image
            alt=''
            className='object-cover object-top'
            fill
            loading='eager'
            quality={IMAGE_QUALITY}
            sizes='(min-width: 1024px) 50vw, 100vw'
            src={src}
          />
        </m.div>
      ))}
      {label && (
        <span className='absolute bottom-3 left-3 rounded-full bg-black/75 px-2.5 py-1 font-medium text-white text-xs'>
          {label}
        </span>
      )}
    </>
  )
}
