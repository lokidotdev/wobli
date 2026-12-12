import type { Style } from 'wobli'
import { LiveSticker } from '~/features/illustrations'
import type { Illustration } from '~/features/illustrations'
import { PresetStrip, formatMultiplier, isDefaultGlobalStyle, useGlobalStyle } from '~/features/style'
import { resetGlobalStyle, setGlobalStyle } from '~/features/style/lib/globalStyle'
import { DEPTH_RANGE, LINE_RANGE, PALETTE_PRESETS } from '~/features/style/lib/style'
import { cn } from '~/shared/lib/cn'
import { Reset } from '~/shared/ui/icons'
import { Slider } from '~/shared/ui/Slider'
import { GHOST } from '~/shared/ui/slush'

/**
 * The hero's style card: the pitch, made by touching it. A live sticker on the left and the controls that restyle it on the
 * right, so every change shows up right beside the control that made it (and on every other sticker on the site). Reset
 * sits beside the title, next to what it undoes.
 */
export function StyleCard({ sample, look, className }: { sample?: Illustration; look: Style; className?: string }) {
  const style = useGlobalStyle()
  const isDefault = isDefaultGlobalStyle(style)
  const palette = PALETTE_PRESETS.find((p) => p.name === style.preset)?.label
  return (
    <div
      role="group"
      aria-label="Style for every illustration"
      className={cn('grid overflow-hidden rounded-[32px] border border-black bg-white md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]', className)}
    >
      <div className="relative flex aspect-[4/3] items-center justify-center border-b border-black bg-slush-mist/60 md:aspect-auto md:min-h-[320px] md:border-r md:border-b-0">
        {sample && <LiveSticker illustration={sample} look={look} className="w-[62%] max-w-[300px]" />}
        <span className="absolute top-4 left-4 rounded-full border border-black bg-white px-3 py-1 text-[11px] slush-label">Live Preview</span>
      </div>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[18px] font-semibold">Try a style</h2>
          <button
            type="button"
            onClick={resetGlobalStyle}
            disabled={isDefault}
            title={isDefault ? 'Already the default style' : 'Back to the default palette, stroke and depth'}
            className={cn(
              GHOST,
              'h-9 px-3.5 text-[12px] transition-[background-color,scale] duration-100 active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 motion-reduce:active:scale-100',
            )}
          >
            <Reset className="size-3.5" />
            Reset
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-[13px] text-black/60">
            Palette · <span className="font-medium text-black">{palette}</span>
          </p>
          <PresetStrip value={style.preset} onChange={(preset) => setGlobalStyle({ preset })} showLabels />
        </div>
        <Slider label="Stroke" value={style.line} {...LINE_RANGE} onChange={(line) => setGlobalStyle({ line })} format={formatMultiplier} />
        <Slider label="Depth" value={style.depth} {...DEPTH_RANGE} onChange={(depth) => setGlobalStyle({ depth })} format={formatMultiplier} />      </div>
    </div>
  )
}
