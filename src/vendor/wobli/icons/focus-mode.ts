// Focus Mode
import { arc, ellipse, line, poly, rect } from '../engine.ts'
import { IN } from '../motions.ts'
import { EXT, FACE, LINE, bubble, glow, outAndBack, outIn, popIn, popScale } from '../parts.ts'
import type { Ease, Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A task card sits among four buzzing app tiles. One by one the tiles shrink away; the card lifts, a gold halo grows out
// behind it, and its focus timer starts to run round. When the timer comes full circle the halo shrinks away, the timer
// rewinds, and the tiles pop back one by one.
const CARD = { x: -100, y: -96, w: 200, h: 192 }
const TIMER: Vec = [0, 36]
const TIMER_R = 36
const QUIET = 10 // the first tile leaves
const STEP = 6
const FOCUS = QUIET + STEP * 3 + 14 // the halo grows, the card lifts
const DONE = 118 // the timer comes full circle
const RETURN = 128 // the first tile comes back
const LINEAR: Ease = [0, 0, 1, 1]
const TIMER_TRIM: Track<number> = [[FOCUS + 6, 0, LINEAR], [DONE, 1, 0], [DONE + 8, 1, IN], [DONE + 22, 0]]

// four app tiles round the card, each with a simple glyph
const TILE = 64
const TILES: ReadonlyArray<{ c: Vec; fill: Shape['fill']; glyph: (c: Vec) => ReadonlyArray<Shape> }> = [
  { c: [-150, -104], fill: 'hot', glyph: ([x, y]) => [{ d: bubble(x - 18, y - 16, 36, 24, 'left', 8), fill: 'white', line: 4 }] },
  {
    c: [150, -96],
    fill: 'main',
    glyph: ([x, y]) => [{ d: rect(x - 18, y - 13, 36, 26, 4), fill: 'white', line: 4 }, { d: line([x - 18, y - 11], [x, y + 2], [x + 18, y - 11]), line: 4 }],
  },
  { c: [-156, 96], fill: 'ok', glyph: ([x, y]) => [{ d: poly([[x - 10, y - 16], [x + 16, y], [x - 10, y + 16]], 3), fill: 'white', line: 4 }] },
  { c: [150, 104], fill: 'gold', glyph: ([x, y]) => [{ d: ellipse(x, y, 15), fill: 'white', line: 4 }, { d: line([x, y - 8], [x, y], [x + 6, y + 4]), line: 4 }] },
]
const tile = ({ c, fill, glyph }: (typeof TILES)[number], i: number): Layer => ({
  parent: 'face',
  a: c,
  p: c,
  m: outIn(QUIET + i * STEP, RETURN + i * STEP),
  shapes: [{ d: rect(c[0] - TILE / 2, c[1] - TILE / 2, TILE, TILE, 18), fill, depth: 0.6 }, ...glyph(c)],
})

const focusMode: Icon = {
  name: 'focus-mode',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 258], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the halo: grows out from behind the card
    { parent: 'face', s: popScale(FOCUS, DONE), shapes: [{ d: rect(CARD.x - 22, CARD.y - 22, CARD.w + 44, CARD.h + 44, 40), fill: 'gold', depth: 0.3 }] },
    {
      id: 'card',
      parent: 'face',
      m: { s: outAndBack<Vec>([100, 100], [106, 106], FOCUS, 14, DONE + 4, 16) },
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: rect(CARD.x + 22, CARD.y + 26, 30, 30, 8), fill: 'tint', depth: 0.3 },
        { d: line([CARD.x + 66, CARD.y + 41], [CARD.x + CARD.w - 24, CARD.y + 41]), line: 7, round: true },
        { d: ellipse(TIMER[0], TIMER[1], TIMER_R), fill: 'tint', depth: 0.25 },
        { d: ellipse(TIMER[0], TIMER[1], 6), fill: 'ink', line: false },
      ],
    },
    { parent: 'card', shapes: [{ d: arc(TIMER[0], TIMER[1], TIMER_R - 10, -90, 269), line: 8, trim: TIMER_TRIM }] },
    ...TILES.map(tile),
    glow('root', [-120, -190], 20, popIn(FOCUS + 8, DONE - 16)),
    glow('root', [170, 10], 14, popIn(FOCUS + 14, DONE - 10)),
  ],
}

export default focusMode
