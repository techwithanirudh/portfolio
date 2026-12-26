'use client'

import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from 'embla-carousel-react'
import * as React from 'react'
import { cn } from '@/lib/utils'

type CarouselApi = UseEmblaCarouselType[1]

interface CarouselProps {
  setApi?: (api: CarouselApi) => void
}

interface CarouselContextProps {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel />')
  }

  return context
}

function Carousel({
  setApi,
  className,
  children,
  ...props
}: React.ComponentProps<'div'> & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel()

  const scrollPrev = React.useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = React.useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  React.useEffect(() => {
    if (!(api && setApi)) {
      return
    }
    // react-doctor-disable-next-line react-doctor/no-pass-data-to-parent, react-doctor/no-pass-live-state-to-parent, react-doctor/no-prop-callback-in-effect -- Embla creates the api inside this child's hook, so the parent has no other way to reach it
    setApi(api)
  }, [api, setApi])

  const contextValue = React.useMemo(() => ({ carouselRef }), [carouselRef])

  return (
    <CarouselContext.Provider value={contextValue}>
      <div
        aria-roledescription='carousel'
        className={cn('relative', className)}
        data-slot='carousel'
        onKeyDownCapture={handleKeyDown}
        role='region'
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: React.ComponentProps<'div'>) {
  const { carouselRef } = useCarousel()

  return (
    <div
      className='overflow-hidden'
      data-slot='carousel-content'
      ref={carouselRef}
    >
      <div
        className={cn('-ml-4 flex touch-pan-y touch-pinch-zoom', className)}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      aria-roledescription='slide'
      className={cn('min-w-0 shrink-0 grow-0 basis-full pl-4', className)}
      data-slot='carousel-item'
      role='group'
      {...props}
    />
  )
}

export { Carousel, type CarouselApi, CarouselContent, CarouselItem }
