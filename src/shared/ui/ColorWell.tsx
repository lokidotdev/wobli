import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { useDismiss } from '~/shared/hooks/useDismiss'
import { cn } from '~/shared/lib/cn'

type Props = { label: string; value: string; onChange: (hex: string) => void; className?: string; showLabel?: boolean }
type Hsv = { h: number; s: number; v: number }

/**
 * A round swatch that opens the picker under it: a saturation/brightness square, a hue strip and a hex field, in the
 * app's own look (white card, black hairline, pills). The card grows out of the swatch and folds back into it.
 */
export function ColorWell({ label, value, onChange, className, showLabel = true }: Props) {
  const [open, setOpen] = useState(false)
  // mounted on the first open and kept, so closing can play out instead of the card vanishing
  const [mounted, setMounted] = useState(false)
  const [alignEnd, setAlignEnd] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  useDismiss(open, () => setOpen(false), root, trigger)

  // open toward whichever side has room, so a swatch near the panel's right edge opens leftward
  useLayoutEffect(() => {
    if (!open || !trigger.current) return
    const r = trigger.current.getBoundingClientRect()
    setAlignEnd(r.left + POP_WIDTH > clipRight(trigger.current) - 8)
  }, [open])

  return (
    <div ref={root} className={cn('relative flex flex-col items-center gap-1.5', className)}>
      <span className="relative block size-9">
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={mounted ? id : undefined}
        onClick={() => {
          setMounted(true)
          setOpen((o) => !o)
        }}
        className="swatch-edge block size-9 cursor-pointer rounded-full outline-offset-2 transition-[outline-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-accent active:scale-[0.94] motion-reduce:active:scale-100"
        style={{ background: value }}
      />
      {mounted && (
        <div
          id={id}
          role="dialog"
          aria-label={label}
          data-open={open}
          data-align={alignEnd ? 'end' : 'start'}
          inert={!open}
          className={cn('color-pop absolute top-[calc(100%+8px)] z-50 flex flex-col gap-3 rounded-[20px] border border-black bg-white p-3', alignEnd ? 'right-0' : 'left-0')}
          style={{ width: POP_WIDTH }}
        >
          <Picker value={value} onChange={onChange} />
        </div>
      )}
      </span>
      {showLabel && <span className="text-[12px] leading-4 font-medium text-label-2">{label}</span>}
    </div>
  )
}

const POP_WIDTH = 236

/** The right edge the card must stay inside: the nearest scrolling or clipping box, or the window. */
function clipRight(el: HTMLElement) {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p)
    if (o.overflowX !== 'visible' || o.overflowY !== 'visible') return p.getBoundingClientRect().right
  }
  return window.innerWidth
}

function Picker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  // the picker keeps its own HSV so hue survives dragging into grey or black, where the hex has none
  const [hsv, setHsv] = useState(() => toHsv(value))
  const last = useRef(value)
  useEffect(() => {
    if (value.toLowerCase() === last.current.toLowerCase()) return
    last.current = value
    setHsv(toHsv(value))
  }, [value])
  const set = (next: Hsv) => {
    setHsv(next)
    const hex = toHex(next)
    last.current = hex
    onChange(hex)
  }

  return (
    <>
      <Area hsv={hsv} onChange={set} />
      <Hue hsv={hsv} onChange={set} />
      <HexField value={toHex(hsv)} onChange={(hex) => set(toHsv(hex))} />
    </>
  )
}

/** Drag anywhere on the element; the handler gets the pointer as 0–1 on each axis. */
function useDrag(onMove: (x: number, y: number) => void) {
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    onMove(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height))
  }
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      move(e)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e),
  }
}

function Area({ hsv, onChange }: { hsv: Hsv; onChange: (hsv: Hsv) => void }) {
  const drag = useDrag((x, y) => onChange({ ...hsv, s: x, v: 1 - y }))
  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
    if (!d) return
    e.preventDefault()
    onChange({ ...hsv, s: clamp(hsv.s + d[0]!), v: clamp(hsv.v + d[1]!) })
  }
  return (
    <div
      {...drag}
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
      onKeyDown={key}
      className="relative h-36 cursor-crosshair touch-none rounded-[14px] border border-black outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
      style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
    >
      <Thumb style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: toHex(hsv) }} />
    </div>
  )
}

function Hue({ hsv, onChange }: { hsv: Hsv; onChange: (hsv: Hsv) => void }) {
  const drag = useDrag((x) => onChange({ ...hsv, h: x * 360 }))
  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1
    const d = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step }[e.key]
    if (d === undefined) return
    e.preventDefault()
    onChange({ ...hsv, h: Math.min(360, Math.max(0, hsv.h + d)) })
  }
  return (
    <div
      {...drag}
      role="slider"
      tabIndex={0}
      aria-label="Hue"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(hsv.h)}
      onKeyDown={key}
      className="relative h-4 cursor-pointer touch-none rounded-full border border-black outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
      style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
    >
      <Thumb style={{ left: `${(hsv.h / 360) * 100}%`, top: '50%', background: `hsl(${hsv.h} 100% 50%)` }} />
    </div>
  )
}

function Thumb({ style }: { style: CSSProperties }) {
  return <span aria-hidden className="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-white ring-1 ring-black" style={style} />
}

/** A hex text field in a pill. Also used on its own beside a swatch, where the swatch already shows the colour. */
export function HexField({ value, onChange, label = 'Hex colour', dot = true, className }: { value: string; onChange: (hex: string) => void; label?: string; dot?: boolean; className?: string }) {
  const [text, setText] = useState(value)
  const [editing, setEditing] = useState(false)
  const shown = editing ? text : value.replace('#', '').toUpperCase()
  return (
    <label className={cn('flex h-9 items-center gap-2 rounded-full border border-black pl-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent', dot ? 'pr-1.5' : 'pr-3.5', className)}>
      <span className="text-[12px] slush-label">Hex</span>
      <span aria-hidden className="ml-auto text-[14px] font-medium text-label-3">
        #
      </span>
      <input
        value={shown}
        maxLength={7}
        spellCheck={false}
        aria-label={label}
        onFocus={() => {
          setText(value.replace('#', '').toUpperCase())
          setEditing(true)
        }}
        onBlur={() => setEditing(false)}
        onChange={(e) => {
          const next = e.currentTarget.value.replace('#', '').toUpperCase()
          setText(next)
          if (/^[0-9A-F]{6}$/.test(next)) onChange(`#${next.toLowerCase()}`)
        }}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="w-[7ch] bg-transparent font-mono text-[14px] font-medium uppercase outline-none"
      />
      {dot && <span className="swatch-edge size-6 shrink-0 rounded-full" style={{ background: value }} />}
    </label>
  )
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

function toHsv(hex: string): Hsv {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  const n = m ? parseInt(m[1]!, 16) : 0
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max }
}

function toHex({ h, s, v }: Hsv) {
  const f = (k: number) => {
    const x = (k + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(x, 4 - x, 1))
  }
  return `#${[f(5), f(3), f(1)].map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`
}
