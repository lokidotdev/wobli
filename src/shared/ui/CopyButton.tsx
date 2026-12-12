import type { ComponentType, ReactNode, SVGProps } from 'react'
import { useFlash } from '~/shared/hooks/useFlash'
import { cn } from '~/shared/lib/cn'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { Check, Copy } from './icons'

type Props = {
  /** What lands on the clipboard; a function is called at click time. */
  text: string | (() => string)
  /** `text`: icon and a word. `icon`: a round icon button. `block`: a full width secondary button. */
  variant?: 'text' | 'icon' | 'block' | 'inline'
  /** `inline` only: what the button shows before the icon; clicking any of it copies. */
  children?: ReactNode
  label?: string
  copiedLabel?: string
  icon?: ComponentType<SVGProps<SVGSVGElement>>
  className?: string
}

/** Copies on click and turns into a check for a moment. Every "copy" on the site is this. */
export function CopyButton({ text, variant = 'text', label = 'Copy', copiedLabel = 'Copied', icon: Icon = Copy, className, children }: Props) {
  const [copied, flash] = useFlash()
  const copy = async () => {
    await navigator.clipboard.writeText(typeof text === 'function' ? text() : text)
    flash()
  }
  const Glyph = copied ? Check : Icon
  // the check pops in where the copy icon was; keyed, so it mounts fresh (and enters) each time
  const glyph = (size: string) => <Glyph key={String(copied)} className={cn(size, copied && 'enter [--enter-dur:150ms] [--enter-scale:0.6]')} />
  // the whole thing is the button: the shown text (children) and the icon copy together
  if (variant === 'inline')
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        className={cn(
          'group inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2',
          className,
        )}
      >
        {children}
        <span className="grid size-6 place-items-center text-black/50 transition-colors group-hover:text-black">{glyph('size-3.5')}</span>
      </button>
    )
  if (variant === 'icon')
    return (
      <IconButton label={label} size="sm" tone="quiet" onClick={copy} className={className}>
        {glyph('size-3.5')}
      </IconButton>
    )
  if (variant === 'block')
    return (
      <Button variant="secondary" onClick={copy} className={className}>
        {glyph('size-4')}
        {copied ? copiedLabel : label}
      </Button>
    )
  return (
    <Button variant="plain" size="sm" onClick={copy} className={cn('text-[12px]! uppercase', className)}>
      {glyph('size-3.5')}
      {copied ? copiedLabel : label}
    </Button>
  )
}
