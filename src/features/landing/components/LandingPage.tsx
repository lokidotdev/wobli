import { Link } from '@tanstack/react-router'
import type { Palette, Style } from 'wobli'
import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { randomPresetForVisit, useGlobalLook } from '~/features/style'
import { LiveSticker, StickerCard, useFeatured, useShuffled } from '~/features/illustrations'
import type { Illustration } from '~/features/illustrations'
import { INSTALL, site } from '~/shared/config/site'
import { cn } from '~/shared/lib/cn'
import { CopyButton } from '~/shared/ui/CopyButton'
import { LetterSticker } from '~/shared/ui/LetterSticker'
import { BAND, FILLED, GHOST, SM } from '~/shared/ui/slush'
import { useLandingMotion } from '../hooks/useLandingMotion'
import { GRID, HERO_COUNT } from '../lib/queries'
import letterD from '../lib/letter-d'
import letterI from '../lib/letter-i'
import { HomeSponsors } from '~/features/sponsors'
import { StyleCard } from './StyleCard'

// The landing page is a sticker book: pastel colour bands, crushed display type, black hairline
// outlines, pills everywhere, no shadows and no gradients. The stickers are the site's own live illustrations, pinned around
// the type like cut-outs. Everything else on the site stays Geist (DESIGN.md).

const rank = (slug: string) => (GRID.indexOf(slug) + GRID.length + 1) % (GRID.length + 1)

type PinProps = { illustration: Illustration; look: Style; index: number; motion: string; className?: string; tilt?: string }

/**
 * A live illustration pinned to the page like a cut-out sticker: tilted, straightening on hover. The outer box is placed by
 * `className` and is what the scroll motion moves (data-pin); the link inside holds the tilt, so the two never fight.
 */
function Pin({ illustration, look, index, motion, className, tilt }: PinProps) {
  return (
    <div data-pin={motion} className={cn('absolute z-10', className)}>
      <Link
        to="/illustrations/$slug"
        params={{ slug: illustration.slug }}
        aria-label={`Customize ${illustration.title}`}
        className={cn('block rounded-[20px] transition-transform duration-300 ease-out hover:scale-105 hover:rotate-0', tilt)}
      >
        <LiveSticker illustration={illustration} look={look} offset={index * 24} enter={0.15 + index * 0.08} priority={index < 4} sizes="(min-width: 640px) 17vw, 28vw" />
      </Link>
    </div>
  )
}

type TagProps = { children: ReactNode; motion: string; className?: string; fill: string; tilt: string }

/**
 * A fact stuck onto the headline like a price label: a small tilted pill in a sticker colour, overlapping the letters.
 * Placed by `className` inside a Tags list from sm up; on a phone the tags line up in a row under the type. The motion pops it on (data-tag).
 */
function Tag({ children, motion, className, fill, tilt }: TagProps) {
  return (
    <li data-tag={motion} className={cn('sm:absolute', className)}>
      <span className={cn('inline-flex h-7 items-center rounded-full border border-black px-3 text-[10px] whitespace-nowrap slush-label sm:h-10 sm:px-5 sm:text-[13px]', fill, tilt)}>
        {children}
      </span>
    </li>
  )
}

/** The layer the tags sit in: over the headline from sm up, out of the pointer's way so the letters under them still answer; on a phone, a row under it, out at either edge. */
function Tags({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className="pointer-events-none relative z-20 mt-6 flex justify-between gap-3 px-1 sm:absolute sm:inset-0 sm:mt-0 sm:block">
      {children}
    </ul>
  )
}

/**
 * The ribbon behind a display headline (DESIGN.md: display type never sits alone on a flat band): one fat looping line,
 * flat colour with the black cut-out outline, running off both edges of the screen. Drawn as the same path twice, the
 * black one a hairline wider. The shape stretches with the band; the stroke does not. The motion draws both paths along
 * their length (data-ribbon).
 */
function Ribbon({ d, motion, className, viewBox = '0 0 1440 600' }: { d: string | ReadonlyArray<string>; motion: string; className?: string; viewBox?: string }) {
  const lines = typeof d === 'string' ? [d] : d
  return (
    <svg
      data-ribbon={motion}
      aria-hidden
      viewBox={viewBox}
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      className={cn('pointer-events-none absolute top-0 left-1/2 h-full w-screen -translate-x-1/2 overflow-visible [--w:clamp(14px,2.6vw,38px)]', className)}
    >
      {/* every outline first, then every fill, so one line's outline never crosses another's colour */}
      {lines.map((line) => (
        <path key={line} d={line} vectorEffect="non-scaling-stroke" stroke="var(--color-black)" style={{ strokeWidth: 'calc(var(--w) + 2px)' }} />
      ))}
      {lines.map((line) => (
        <path key={line} d={line} vectorEffect="non-scaling-stroke" stroke="currentColor" style={{ strokeWidth: 'var(--w)' }} />
      ))}
    </svg>
  )
}

const TAKE_RIBBON = 'M-60 420 C 160 560 330 330 250 190 C 190 80 50 150 120 270 C 220 440 560 60 800 90 C 1040 120 1060 500 1230 510 C 1390 520 1420 300 1300 280 C 1190 262 1190 420 1320 430 C 1400 436 1460 400 1500 360'

const Spark = ({ className }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 0c1 7 4 10 12 12-8 2-11 5-12 12-1-7-4-10-12-12 8-2 11-5 12-12Z" />
  </svg>
)

const TAPE = ['Pick a palette', 'Set the outline', 'Dial the depth', 'Export a PNG', 'Drop in React']

/**
 * The tape that closes the hero: a tilted yellow strip of display type, stuck across the seam into the next band. It
 * says the three steps the next band spells out, so it is decoration to a screen reader.
 */
function Tape() {
  const run = (
    <ul className="flex shrink-0">
      {TAPE.map((t) => (
        <li key={t} className="flex items-center whitespace-nowrap">
          {t}
          <Spark className="mx-[0.55em] size-[0.5em]" />
        </li>
      ))}
    </ul>
  )
  return (
    <div aria-hidden className="relative z-10 -mx-[3vw] -mb-px translate-y-1/2 -rotate-2 overflow-hidden border-y border-black bg-slush-sunburst py-[0.45em] text-[clamp(1.375rem,3.4vw,3rem)] slush-display">
      {/* each half holds the run three times, so one half always covers the widest screen */}
      <div className="slush-marquee flex w-max [animation-duration:48s]">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {run}
            {run}
            {run}
          </div>
        ))}
      </div>
    </div>
  )
}

// where the three hero stickers sit: out at the corners, clear of the headline
const HERO_PINS = [
  ['top-0 left-0 w-[25vw] max-w-[230px] sm:w-[16vw]', '-rotate-12'],
  ['top-0 right-0 w-[24vw] max-w-[220px] sm:w-[15vw]', 'rotate-[10deg]'],
  // left of the first two lines, from sm up, clear of the wide bottom line; a phone has room for two stickers, so this one
  // sits it out and the tags take the space
  ['top-[34%] left-0 w-[11vw] max-w-[170px] max-sm:hidden', 'rotate-[8deg]'],
] as const

const HEADLINE = [['Animated'], ['isometric'], ['illustrations']]
/** The letter that becomes the live sticker: the I that starts ISOMETRIC. */
const STICKER_AT = HEADLINE[0]!.join('').length
const LETTER_SLOTS = ['main', 'gold', 'ok', 'hot', 'deep'] as const
const LETTER_TILT = [-7, 5, -4, 8, -6, 4, 7, -5, 6, -8, 5]

/**
 * The headline, a letter at a time. Hover one and it becomes a sticker: it takes a colour from the palette picked in
 * "Try a Style", gets the black cut-out outline and tips up off the page. The colour fades out slowly, so sweeping across
 * leaves a trail. It is the pitch in the headline itself: the type restyles live, like the illustrations do.
 */
function Headline({ look }: { look: Style & { palette: Palette } }) {
  const palette = look.palette
  let n = 0
  return (
    <h1
      aria-label="Animated isometric illustrations"
      className="relative text-center text-[clamp(2.25rem,11vw,10rem)] leading-[1.1]! slush-display"
    >
      {HEADLINE.map((words, row) => (
        <span key={row} aria-hidden className="block">
          {words.map((word, w) => (
            <span key={word}>
              {w > 0 && ' '}
              <span className="inline-block whitespace-nowrap">
                {[...word].map((ch) => {
                  const i = n++
                  const style = { '--c': palette[LETTER_SLOTS[i % LETTER_SLOTS.length]!], '--r': `${LETTER_TILT[i % LETTER_TILT.length]}deg` } as CSSProperties
                  // the first I of ISOMETRIC is the pitch itself: a live sticker standing in the type, in the look picked below
                  if (i === STICKER_AT) return <LetterSticker key={i} icon={letterI} look={look} label="I" enter={0.5} className="slush-letter mx-[0.02em] w-[0.46em]" style={style} />
                  return (
                    <span key={i} className="slush-letter" style={style}>
                      {ch}
                    </span>
                  )
                })}
              </span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}

// the hover lives in app.css (.quiet-link): a drawn underline, plus a nudge for the star or arrow inside
const QUIET_LINK = 'quiet-link'
// the one big call to action a band gets; it gives on the press, not on release
const PRIMARY_XL = 'h-14 px-8 text-[15px] transition-[background-color,scale] duration-100 active:scale-[0.97] motion-reduce:active:scale-100'

function Hero({ items, sample, look }: { items: ReadonlyArray<Illustration>; sample?: Illustration; look: Style & { palette: Palette } }) {
  return (
    <section data-hero className="overflow-x-clip bg-slush-sky pt-(--nav-h)">
      <div className={cn(BAND, 'pt-4 pb-12 sm:pb-16')}>
        {/* the gap under the headline is a third of the gap over it (that one counts the band's 1rem top padding too) */}
        <div className="relative pt-[27vw] pb-[calc((27vw+1rem)/3)] sm:pt-[12vw] sm:pb-[calc((12vw+1rem)/3)] lg:pt-[9vw] lg:pb-[calc((9vw+1rem)/3)] min-[1440px]:pt-[130px] min-[1440px]:pb-[calc((130px+1rem)/3)]">
          {/* the headline and the facts stuck on it move as one */}
          <div data-hero-title className="relative">
            <Headline look={look} />
            {/* the tags sit around the two short lines and over the top, never on the wide bottom line */}
            <Tags label="In short">
              <Tag motion="hero" className="max-sm:order-2 sm:top-[49%] sm:right-[2%]" fill="bg-slush-mint" tilt="rotate-[5deg] sm:rotate-[7deg]">
                Free &amp; MIT
              </Tag>
              <Tag motion="hero" className="max-sm:order-1 sm:top-[-16%] sm:left-[22%]" fill="bg-slush-sunburst" tilt="-rotate-[5deg] sm:-rotate-[8deg]">
                No account
              </Tag>
              <Tag motion="hero" className="top-[-16%] right-[22%] max-sm:hidden" fill="bg-slush-lavender" tilt="-rotate-[4deg]">
                Drawn in code
              </Tag>
            </Tags>
          </div>
          {items.slice(0, HERO_PINS.length).map((it, i) => (
            <Pin key={it.slug} illustration={it} look={look} index={i} motion="hero" className={HERO_PINS[i]![0]} tilt={HERO_PINS[i]![1]} />
          ))}
        </div>

        <p className="mx-auto max-w-3xl text-center text-[20px] leading-[1.2] font-medium text-balance sm:text-[24px]">
          Animated isometric illustrations you restyle in the browser. Pick a palette, set the outline and depth, then export a PNG or a
          component for React and Next.js.
        </p>
        {/* one obvious action; the rest is a quiet line of text under it */}
        <div className="mt-8 flex flex-col items-center gap-4">
          <Link
            to="/illustrations"
            className={cn(FILLED, PRIMARY_XL, 'slush-pill [--c:var(--color-slush-sunburst)] [--r:-2deg] hover:text-black focus-visible:text-black')}
          >
            Browse Illustrations
          </Link>
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] font-medium text-black/60">
            <a href={site.repoUrl} target="_blank" rel="noreferrer" className={QUIET_LINK}>
              <span aria-hidden className="quiet-star">
                ★
              </span>{' '}
              Star on GitHub
            </a>
            <span aria-hidden className="text-black/25">
              ·
            </span>
            <Link to="/sponsors" className={QUIET_LINK}>
              Become a sponsor{' '}
              <span aria-hidden className="quiet-arrow">
                →
              </span>
            </Link>
          </p>
        </div>

        {/* the pitch, made by touching it: this card restyles every sticker on the page */}
        <StyleCard sample={sample} look={look} className="mx-auto mt-12 max-w-5xl sm:mt-14" />
      </div>
      <Tape />
    </section>
  )
}

const STEPS = [
  ['Pick', 'Start from any illustration. Each one is code, drawn live on a canvas, so nothing is baked in.', 'bg-slush-lavender'],
  ['Tweak', 'Every colour is a role, not a hex. Swap a palette, shift the hue, set your brand, outline and depth.', 'bg-slush-sunburst'],
  ['Export', 'A transparent PNG at any size, a React component with your style in its props, or a link to the look.', 'bg-slush-mint'],
] as const
const STEP_TILT = ['-rotate-6', 'rotate-[5deg]', '-rotate-[4deg]']

function How({ items, look }: { items: ReadonlyArray<Illustration>; look: Style }) {
  return (
    <section className="bg-white" aria-labelledby="how">
      <div className={cn(BAND, 'py-20 sm:py-28')}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="how" data-lines className="text-[clamp(4.25rem,15vw,13.75rem)] slush-display">
            {['Pick.', 'Tweak.', 'Export.'].map((line) => (
              <span key={line} data-line className="block">
                {line}
              </span>
            ))}
          </h2>
          <p data-rise className="max-w-[9em] text-[clamp(2rem,4.4vw,4rem)] leading-none font-bold lg:pb-2 lg:text-right">No design tool in between.</p>
        </div>
        <ol data-steps className="mt-12 grid gap-4 sm:mt-16 md:grid-cols-3">
          {STEPS.map(([title, body, fill], i) => {
            const it = items[i]
            return (
              <li key={title} data-step className={cn('relative flex flex-col rounded-[40px] border border-black p-6 sm:p-8', fill)}>
                <div className="flex items-start justify-between">
                  <span className="inline-flex h-9 items-center rounded-full border border-black bg-white px-3.5 text-[13px] slush-label tabular-nums">0{i + 1}</span>
                  {it && (
                    <div data-step-sticker className="-mt-16 -mr-2 w-[46%] max-w-[190px] sm:-mt-20">
                      <LiveSticker illustration={it} look={look} offset={i * 30} sizes="(min-width: 768px) 190px, 37vw" className={STEP_TILT[i]} />
                    </div>
                  )}
                </div>
                <h3 className="mt-6 text-[clamp(3rem,6vw,5rem)] slush-display">{title}</h3>
                <p className="mt-4 max-w-sm text-[16px] leading-[1.39] font-medium">{body}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

// Only whole rows, whatever the column count and however many are featured: a card past the last full row is hidden at that
// breakpoint. Two rows at most, except a phone's single column, which gets four. Columns: 1 below sm, 2 from sm, 3 from lg, 4 from xl.
const PHONE_ROWS = 4
const fullRows = (n: number, cols: number) => (n < cols ? n : Math.min(Math.floor(n / cols), 2) * cols)
const rowClass = (i: number, n: number) =>
  cn(i >= Math.min(n, PHONE_ROWS) && 'max-sm:hidden', i >= fullRows(n, 2) && 'sm:max-lg:hidden', i >= fullRows(n, 3) && 'lg:max-xl:hidden', i >= fullRows(n, 4) && 'xl:hidden')

function Featured({ items, look }: { items: ReadonlyArray<Illustration>; look: Style }) {
  return (
    <section className="bg-slush-concrete" aria-labelledby="all">
      <div className={cn(BAND, 'py-20 sm:py-28')}>
        <div className="relative">
          {/* the D is a live sticker standing in the type, like the hero's I */}
          <h2 id="all" data-lines aria-label="Featured" className="text-[clamp(3.75rem,15.5vw,14rem)] slush-display">
            <span data-line aria-hidden className="block whitespace-nowrap">
              Feature
              <LetterSticker icon={letterD} look={look} label="D" className="ml-[0.03em] w-[0.52em]" />
            </span>
          </h2>
        </div>
        <p data-rise className="mt-5 text-[24px] leading-[1.2] font-medium sm:text-[30px]">All of them, in your style.</p>
        <div data-cards className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((it, i) => (
            // the wrapper is what the scroll motion deals in, so it stays put (keyed by slot) when a visit's random set
            // swaps the cards in; the card inside keeps its own hover lift
            // react-doctor-disable-next-line react-doctor/no-array-index-as-key
            <div key={i} data-card className={cn('grid', rowClass(i, items.length))}>
              <StickerCard key={it.slug} illustration={it} look={look} offset={i * 20} />
            </div>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link to="/illustrations" className={cn(GHOST, SM)}>
            Browse All Illustrations
          </Link>
        </div>
      </div>
    </section>
  )
}

function TakeHome({ pins, look }: { pins: ReadonlyArray<Illustration>; look: Style }) {
  return (
    <section className="overflow-x-clip bg-slush-blue" aria-labelledby="take">
      <div className={cn(BAND, 'py-20 text-center sm:py-28')}>
        <div className="relative py-[25vw] sm:py-[5vw]">
          <Ribbon d={TAKE_RIBBON} motion="take" className="text-slush-sunburst" />
          {/* the headline and what you leave with, stuck on it: they swell as one */}
          <div data-grow className="relative">
            <h2 id="take" className="text-[clamp(4rem,17vw,15.5rem)] slush-display">
              Take it
              <br />
              home
            </h2>
            {/* each tag keeps to a corner the stickers do not use: stickers top left and bottom right, tags the other two */}
            <Tags label="What you leave with">
              <Tag motion="take" className="max-sm:top-[-26%] max-sm:right-[3%] sm:top-[-10%] sm:right-[7%]" fill="bg-white" tilt="rotate-[6deg]">
                PNG, any size
              </Tag>
              <Tag motion="take" className="max-sm:bottom-[-26%] max-sm:left-[3%] sm:top-[80%] sm:left-[2%]" fill="bg-slush-mint" tilt="-rotate-[7deg]">
                React &amp; Next.js
              </Tag>
              <Tag motion="take" className="bottom-[-13%] left-[38%] max-sm:hidden" fill="bg-slush-lavender" tilt="rotate-[4deg]">
                A link to the look
              </Tag>
            </Tags>
          </div>
          {pins[0] && <Pin illustration={pins[0]} look={look} index={6} motion="take-left" className="top-0 left-0 w-[28vw] max-w-[220px] sm:w-[16vw]" tilt="-rotate-[10deg]" />}
          {pins[1] && <Pin illustration={pins[1]} look={look} index={7} motion="take-right" className="right-0 bottom-0 w-[28vw] max-w-[220px] sm:w-[16vw]" tilt="rotate-[9deg]" />}
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-[20px] leading-[1.2] font-medium text-balance sm:text-[24px]">
          A transparent PNG, a React component, or a link to the look. Free and MIT, no account.
        </p>
        {/* as in the hero: one obvious action, then a quiet line with the docs and the install command */}
        <div className="mt-8 flex flex-col items-center gap-4">
          <Link to="/illustrations" className={cn(FILLED, PRIMARY_XL)}>
            Browse Illustrations
          </Link>
          <p data-rise className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13px] font-medium text-black/70">
            <Link to="/docs" className={QUIET_LINK}>
              Read the docs →
            </Link>
            <span aria-hidden className="text-black/30">
              ·
            </span>
            {/* the fastest way home: the install line, one click from the clipboard */}
            <CopyButton variant="inline" text={INSTALL} label="Copy install command">
              <code className="font-mono text-[13px]">
                <span aria-hidden className="mr-1.5 select-none text-black/40">$</span>
                {INSTALL}
              </code>
            </CopyButton>
          </p>
        </div>
      </div>
    </section>
  )
}

export function LandingPage() {
  const { data: featured } = useFeatured(GRID.length)
  const items = featured.slice(0, HERO_COUNT)
  // the grid: the eight featured, in this order, as two full rows of four
  const grid = [...featured].sort((a, b) => rank(a.slug) - rank(b.slug))
  // the Featured section: the featured eight as rendered, then a random eight from the whole catalogue for this visit, swapped
  // in long before the section scrolls into view
  const shuffled = useShuffled(GRID.length)
  const look = useGlobalLook()
  // stickers for the lower bands: ones the hero has not already shown come first
  const hero = new Set(items.map((it) => it.slug))
  const rest = [...grid.filter((it) => !hero.has(it.slug)), ...grid.filter((it) => hero.has(it.slug))]
  // wraps round, so every band gets its stickers even when few are featured
  const pick = (from: number, count: number) => (rest.length ? Array.from({ length: count }, (_, i) => rest[(from + i) % rest.length]!) : [])

  // a fresh random palette on every visit, for this page only (not saved; the other pages keep the visitor's own look)
  useEffect(() => randomPresetForVisit(), [])

  const root = useRef<HTMLDivElement>(null)
  useLandingMotion(root)

  return (
    <div ref={root}>
      <Hero items={items} sample={pick(3, 1)[0]} look={look} />
      <How items={pick(0, 3)} look={look} />
      <Featured items={shuffled?.length === GRID.length ? shuffled : grid} look={look} />
      <TakeHome pins={pick(4, 2)} look={look} />
      <HomeSponsors />
    </div>
  )
}
