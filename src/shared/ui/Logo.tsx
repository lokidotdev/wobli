import { useId, useRef } from 'react'
import type { AnimationEvent, CSSProperties, PointerEvent } from 'react'

// The looped W: one ribbon in wobli's blue. Same drawing as media/logo/logo.svg and public/favicon.svg.
const RIBBON = 'M2.6 9.4C3.6 17.6 6 24.2 9.8 24.2C15.6 24.2 20.6 13.6 19.2 9.4C18 5.9 14 5.9 12.8 9.4C11.4 13.6 16.4 24.2 22.2 24.2C26 24.2 28.4 17.6 29.4 9.4'
// The same line carried straight on past both ends, so a colour also crosses the round tips; a mask trims it to the W
const TRACK = `M2.31 7.02L${RIBBON.slice(1)}L29.69 7.02`
// The colours that run along it on hover, first to last (.logo-run in app.css)
const RUN = ['#34c759', '#ffd60a', '#8cc6ff']

export function Logo({ className }: { className?: string }) {
  const mask = useId()
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none" strokeWidth="3.6" strokeLinejoin="round">
      <path d={RIBBON} stroke="#0a84ff" strokeLinecap="round" />
      {/* a hair wider than the ribbon, so the mask shapes only the tips and leaves no blue fringe along the sides */}
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
        <path d={RIBBON} stroke="#fff" strokeWidth="3.7" strokeLinecap="round" />
      </mask>
      <g mask={`url("#${mask}")`}>
        {RUN.map((colour, i) => (
          <path key={colour} d={TRACK} pathLength={100} stroke={colour} className="logo-run" style={{ '--i': i } as CSSProperties} />
        ))}
      </g>
    </svg>
  )
}

// By this point of a 2400ms cycle the colours and the last letter are done, and the rest of it is a wait (app.css)
const SETTLED_MS = 1360
const CYCLE_MS = 2400

/**
 * Spread on the link that holds a <Logo>: while a mouse is over it colours run along the logo's ribbon
 * (data-shuffle, app.css). On leave the running cycle finishes first, so nothing is cut off mid-ribbon. Coming back while
 * that cycle is only waiting starts a new one at once. Touch never starts it: a tap would fire a stray hover before
 * navigating.
 * With no logo inside (the footer wordmark), `lettersOnly` stops it on the first letter's cycle instead: by then every
 * later letter has already popped and settled.
 */
export function useLogoShuffle({ lettersOnly = false }: { lettersOnly?: boolean } = {}) {
  const leaving = useRef(false)
  return {
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse') return
      leaving.current = false
      if (e.currentTarget.dataset.shuffle === undefined) {
        e.currentTarget.dataset.shuffle = ''
        return
      }
      const running = e.currentTarget.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && /^(logo-run|nav-letter-pop)$/.test(a.animationName))
      if (Number(running[0]?.currentTime ?? 0) % CYCLE_MS > SETTLED_MS) for (const a of running) a.currentTime = 0
    },
    onPointerLeave: () => {
      leaving.current = true
    },
    onAnimationIteration: (e: AnimationEvent<HTMLElement>) => {
      // the name's letters loop too, on their own offsets: only the logo's cycle decides when to stop
      const ends = lettersOnly ? e.animationName === 'nav-letter-pop' && (e.target as HTMLElement).dataset.lead !== undefined : e.animationName === 'logo-run'
      if (!leaving.current || !ends) return
      leaving.current = false
      delete e.currentTarget.dataset.shuffle
    },
  }
}
