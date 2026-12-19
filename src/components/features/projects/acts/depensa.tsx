'use client'

import { animate, m } from 'motion/react'
import { useEffect, useRef } from 'react'

// The same 28 days the cover shows
const LINES = [
  ['Food', 539.2],
  ['Shopping', 346.8],
  ['Rides', 179.4],
  ['The rest', 219.1],
] as const
const TOTAL = LINES.reduce((sum, [, amount]) => sum + amount, 0)

const PRINT_S = 1.9
const ZIGZAG =
  'conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 10px 100%'

const money = (amount: number) =>
  amount.toLocaleString('en-US', { currency: 'USD', style: 'currency' })

/** Prints a receipt for what the cover says was spent */
export default function DepensaAct() {
  const totalRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const count = animate(0, TOTAL, {
      duration: PRINT_S,
      ease: 'easeOut',
      onUpdate: (value) => {
        if (totalRef.current) {
          totalRef.current.textContent = money(value)
        }
      },
    })
    return () => count.stop()
  }, [])

  return (
    <div className='absolute inset-x-0 top-0 flex justify-center'>
      <div className='absolute top-0 z-10 h-1.5 w-52 rounded-b-full bg-black/80 shadow-md' />
      {/* Steps, because receipt printers feed a line at a time */}
      <m.div
        animate={{ y: '0%' }}
        className='w-44 bg-white px-3.5 pt-5 pb-5 font-mono text-[0.6875rem] text-neutral-800 leading-5 drop-shadow-xl'
        initial={{ y: '-101%' }}
        style={{ mask: ZIGZAG }}
        transition={{
          duration: PRINT_S,
          ease: (t: number) => Math.ceil(t * 14) / 14,
        }}
      >
        <p className='text-center font-semibold'>DEPENSA</p>
        <p className='mb-1.5 border-neutral-300 border-b border-dashed pb-1.5 text-center text-neutral-500'>
          23 orders, 28 days
        </p>
        {LINES.map(([label, amount]) => (
          <p className='flex justify-between tabular-nums' key={label}>
            <span>{label}</span>
            <span>{money(amount)}</span>
          </p>
        ))}
        <p className='mt-1.5 flex justify-between border-neutral-300 border-t border-dashed pt-1.5 font-semibold tabular-nums'>
          <span>TOTAL</span>
          <span ref={totalRef}>{money(0)}</span>
        </p>
      </m.div>
    </div>
  )
}
