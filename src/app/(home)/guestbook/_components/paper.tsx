import { cn } from '@/lib/utils'

const LIFTED_LEFT = '[border-bottom-left-radius:50%_6px]'
const LIFTED_RIGHT = '[border-bottom-right-radius:50%_6px]'

const STOCKS = [
  `${LIFTED_RIGHT} bg-[#fffcf2] dark:bg-[#46423b]`,
  `${LIFTED_LEFT} paper-graph bg-[#e8eefb] dark:bg-[#323e5e]`,
  'paper-turned bg-[#f9ecd9] [--fold:#fdf5e8] dark:bg-[#59452f] dark:[--fold:#745d44]',
  `${LIFTED_LEFT} ${LIFTED_RIGHT} bg-[#e8f1e4] dark:bg-[#33493c]`,
]

/** Text on the paper. In the dark it's a white pen on colored card */
export const INK =
  'dark:[--color-foreground:#f4f2ed] dark:[--color-muted-foreground:#c4c1b9]'

/**
 * A sheet of paper that fills its parent, with the shadow it throws on the
 * wall. The parent sets `isolate`, and `group/note` to make it lift
 */
export const Paper = ({
  className,
  seed,
}: {
  className?: string
  /** Picks the stock, so a note is on the same paper on every visit */
  seed: number
}) => (
  <span
    aria-hidden
    className={cn('pointer-events-none absolute inset-0 -z-1', className)}
  >
    <span className='absolute inset-x-[3px] top-1.5 bottom-[9px] rounded-br-[20px] shadow-[0_6px_3px_rgb(50_44_34/0.16),0_9px_8px_rgb(50_44_34/0.12),0_18px_20px_-8px_rgb(50_44_34/0.2)] dark:shadow-[0_6px_3px_rgb(0_0_0/0.45),0_9px_8px_rgb(0_0_0/0.3),0_20px_22px_-8px_rgb(0_0_0/0.5)]' />
    <span className='absolute inset-x-[3px] top-1.5 bottom-[9px] rounded-br-[20px] opacity-0 shadow-[0_14px_12px_rgb(50_44_34/0.1),0_30px_30px_rgb(50_44_34/0.18)] transition-opacity duration-300 ease-out-strong group-hover/note:opacity-60 group-data-held/note:opacity-100 dark:shadow-[0_14px_12px_rgb(0_0_0/0.3),0_30px_30px_rgb(0_0_0/0.45)]' />
    <span
      className={cn(
        'absolute inset-0 rounded-[1.5px] shadow-[inset_0_1px_0_rgb(255_255_255/0.75),inset_0_-1px_0_rgb(60_50_30/0.1)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.13),inset_0_-1px_0_rgb(0_0_0/0.28)]',
        STOCKS[seed % STOCKS.length]
      )}
    />
  </span>
)
