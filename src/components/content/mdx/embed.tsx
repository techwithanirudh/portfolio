import { ImageZoom } from 'fumadocs-ui/components/image-zoom'
import type { ImageProps } from 'next/image'

const FrameOutline = () => (
  <div className='pointer-events-none absolute inset-0 rounded-xl ring-1 ring-black/10 ring-inset dark:ring-white/10' />
)

export type FramedImageProps = Omit<
  ImageProps,
  'alt' | 'height' | 'src' | 'width'
> &
  Partial<Pick<ImageProps, 'alt' | 'height' | 'src' | 'width'>>

export function FramedImage({
  alt = '',
  src,
  className,
  height = 630,
  width = 1200,
  ...props
}: FramedImageProps) {
  if (!src) {
    return null
  }

  return (
    <figure className='relative my-[1.25em] [&_img]:rounded-xl'>
      <ImageZoom
        alt={alt}
        className={className}
        height={height}
        src={src}
        width={width}
        {...props}
      />
      <FrameOutline />
    </figure>
  )
}
