'use client'

import { useTheme } from 'next-themes'
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { Icons } from '@/components/icons/icons'
import { Button } from '@/components/ui/button'
import { useRefHistory } from '@/hooks/use-ref-history'
import { cn } from '@/lib/utils'

interface Point {
  x: number
  y: number
}

interface SignaturePadProps {
  /** An earlier signature to carry on from, as `onChange` gave it */
  defaultValue?: string
  disabled?: boolean
  onChange?: (dataUrl: string) => void
  onClear?: () => void
}

const OUTPUT_WIDTH = 560
const OUTPUT_HEIGHT = 252
const STROKE_WIDTH = 2

function tint(ctx: CanvasRenderingContext2D, color: string) {
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.restore()
}

function wipe(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.restore()
}

function exportCanvas(source: HTMLCanvasElement): string {
  const output = document.createElement('canvas')
  output.width = OUTPUT_WIDTH
  output.height = OUTPUT_HEIGHT
  const ctx = output.getContext('2d')
  if (!ctx) {
    return source.toDataURL('image/png')
  }

  const scale = Math.min(
    OUTPUT_WIDTH / source.width,
    OUTPUT_HEIGHT / source.height
  )
  const w = source.width * scale
  const h = source.height * scale
  ctx.drawImage(source, (OUTPUT_WIDTH - w) / 2, (OUTPUT_HEIGHT - h) / 2, w, h)
  tint(ctx, '#000')

  return output.toDataURL('image/png')
}

/** A line to sign on. It has no background, so it sits on whatever is under it */
export function SignaturePad({
  defaultValue,
  onChange,
  onClear,
  disabled = false,
}: SignaturePadProps) {
  const { resolvedTheme } = useTheme()

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const isDrawing = useRef(false)
  const lastPoint = useRef<Point | null>(null)
  const strokes = useRef(0)
  const [isInked, setIsInked] = useState(!!defaultValue)
  const strokeColor = useRef('')
  const history = useRefHistory<ImageData>()

  useEffect(() => {
    strokeColor.current = resolvedTheme === 'dark' ? '#fff' : '#000'

    const ctx = ctxRef.current
    if (ctx && strokes.current > 0) {
      tint(ctx, strokeColor.current)
    }
  }, [resolvedTheme])

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!(canvas && container)) {
      return
    }

    const rect = container.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const w = Math.round(rect.width * dpr)
    const h = Math.round(rect.height * dpr)
    if (canvas.width === w && canvas.height === h) {
      return
    }

    const ctx = ctxRef.current
    const snapshot =
      ctx && strokes.current > 0
        ? ctx.getImageData(0, 0, canvas.width, canvas.height)
        : null

    canvas.width = w
    canvas.height = h
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`

    const newCtx = canvas.getContext('2d')
    if (!newCtx) {
      return
    }

    ctxRef.current = newCtx
    newCtx.scale(dpr, dpr)
    newCtx.lineCap = 'round'
    newCtx.lineJoin = 'round'

    if (snapshot) {
      newCtx.putImageData(snapshot, 0, 0)
    }
  }, [])

  useEffect(() => {
    setupCanvas()
    const container = containerRef.current
    if (!container) {
      return
    }

    const observer = new ResizeObserver(setupCanvas)
    observer.observe(container)
    return () => observer.disconnect()
  }, [setupCanvas])

  const [firstValue] = useState(defaultValue)

  useEffect(() => {
    if (!firstValue) {
      return
    }
    const image = new Image()
    image.onload = () => {
      const canvas = canvasRef.current
      const ctx = ctxRef.current
      // Anything drawn while it loaded wins
      if (!(canvas && ctx) || strokes.current > 0) {
        return
      }
      const { height, width } = canvas.getBoundingClientRect()
      ctx.drawImage(image, 0, 0, width, height)
      tint(ctx, strokeColor.current)
      strokes.current = 1
      history.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
    }
    image.src = firstValue
    return () => {
      image.onload = null
    }
  }, [firstValue, history])

  const getPoint = (e: PointerEvent): Point | null => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) {
      return null
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const commitStroke = () => {
    const canvas = canvasRef.current
    const ctx = ctxRef.current
    if (!(canvas && ctx)) {
      return
    }

    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height))
    onChange?.(exportCanvas(canvas))
  }

  const onPointerDown = (e: PointerEvent) => {
    if (disabled) {
      return
    }
    e.preventDefault()

    const canvas = canvasRef.current
    const ctx = ctxRef.current
    const point = getPoint(e)
    if (!(canvas && ctx && point)) {
      return
    }

    canvas.setPointerCapture(e.pointerId)
    isDrawing.current = true
    strokes.current += 1
    setIsInked(true)
    lastPoint.current = point

    ctx.fillStyle = strokeColor.current
    ctx.beginPath()
    ctx.arc(point.x, point.y, STROKE_WIDTH / 2, 0, Math.PI * 2)
    ctx.fill()
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!isDrawing.current) {
      return
    }
    e.preventDefault()

    const ctx = ctxRef.current
    const point = getPoint(e)
    const prev = lastPoint.current
    if (!(ctx && point && prev)) {
      return
    }

    ctx.strokeStyle = strokeColor.current
    ctx.lineWidth = STROKE_WIDTH
    ctx.beginPath()
    ctx.moveTo(prev.x, prev.y)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()
    lastPoint.current = point
  }

  const onPointerUp = () => {
    if (!isDrawing.current) {
      return
    }
    isDrawing.current = false
    lastPoint.current = null
    commitStroke()
  }

  // Snapshots keep the color and size the pad had when they were taken
  const restore = (ctx: CanvasRenderingContext2D, snapshot: ImageData) => {
    wipe(ctx)
    ctx.putImageData(snapshot, 0, 0)
    tint(ctx, strokeColor.current)
    onChange?.(exportCanvas(ctx.canvas))
  }

  const clear = () => {
    const ctx = ctxRef.current
    if (!ctx) {
      return
    }

    wipe(ctx)
    strokes.current = 0
    setIsInked(false)
    history.clear()
    onClear?.()
  }

  const undo = () => {
    const ctx = ctxRef.current
    if (!(ctx && history.canUndo())) {
      return
    }

    const snapshot = history.undo()
    if (snapshot) {
      strokes.current -= 1
      restore(ctx, snapshot)
    } else {
      wipe(ctx)
      strokes.current = 0
      setIsInked(false)
      onClear?.()
    }
  }

  return (
    <div className='flex items-end justify-between gap-2'>
      <div
        // The shape of the saved picture, so nothing is cropped or thinned
        className="relative aspect-[20/9] w-60 max-w-full before:absolute before:inset-x-0 before:bottom-6 before:border-foreground/30 before:border-b before:border-dashed before:content-['']"
        ref={containerRef}
      >
        {isInked ? null : (
          <span className='pointer-events-none absolute bottom-6.5 left-0.5 font-hand text-muted-foreground text-xl'>
            Sign here
          </span>
        )}
        <canvas
          // A <label> cannot name a canvas (it is not labelable)
          aria-label='Signature'
          className={cn(
            'absolute inset-0 size-full',
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-crosshair'
          )}
          onPointerDown={onPointerDown}
          onPointerLeave={onPointerUp}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          ref={canvasRef}
          role='img'
          style={{ touchAction: 'none' }}
        />
      </div>
      {isInked ? (
        <div className='-mr-2.5 flex text-muted-foreground'>
          <Button
            aria-label='Undo stroke'
            disabled={disabled}
            onClick={undo}
            size='icon'
            type='button'
            variant='ghost'
          >
            <Icons.undo className='size-4' />
          </Button>
          <Button
            aria-label='Clear signature'
            disabled={disabled}
            onClick={clear}
            size='icon'
            type='button'
            variant='ghost'
          >
            <Icons.eraser className='size-4' />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
