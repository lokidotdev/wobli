// Inventory Count
import { rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, numeral, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A warehouse shelf with two rows of boxes and a count tag on top. The boxes are ticked off one after another, each giving a
// little hop as its check lands, and the count on the tag rolls up with every tick to 6, with a sparkle. After the hold the
// checks go and the count rolls back to 0.
const SHELF = { x: -170, w: 340 }
const SHELVES = [-6, 130] // each shelf board's top
const COLS = [-110, 0, 110]
const BOXES: ReadonlyArray<readonly [number, number]> = SHELVES.flatMap((y) => COLS.map((x) => [x, y] as const))
const FILLS: ReadonlyArray<Shape['fill']> = ['gold', 'main', 'gold', 'main', 'gold', 'hot']
const TICK = 10 // the first box is ticked
const GAP = 8
const TICKS = BOXES.map((_, i) => TICK + i * GAP)
const DONE = TICKS[TICKS.length - 1] + 6
const RESET = 132

const TAG = { x: -60, y: -190, w: 120, h: 64 }
const count = (n: number) => numeral(n, -14, TAG.y + 12, 28, 40)
const COUNT: Track<string> = [
  [0, count(0), 0],
  ...TICKS.flatMap((t, i): ReadonlyArray<Key<string>> => [[t, count(i), SNAP], [t + 4, count(i + 1), 0]]),
  [RESET, count(BOXES.length), SNAP],
  [RESET + 10, count(0)],
]

const box = ([x, y]: readonly [number, number], i: number): Layer => ({
  parent: 'shelf',
  a: [x, y],
  p: [x, y],
  m: hit(TICKS[i], [0, -8], 0.5),
  shapes: [
    { d: rect(x - 44, y - 76, 88, 76, 10), fill: FILLS[i], depth: 0.7 },
    { d: rect(x - 10, y - 76, 20, 30, 3), fill: 'paper', depth: 0.1 },
  ],
})

const tick = ([x, y]: readonly [number, number], i: number): Layer => {
  const c: Vec = [x + 34, y - 70]
  return { parent: 'shelf', a: c, p: c, m: popIn(TICKS[i], RESET - 4 + i * 2), shapes: checkBadge(c, 18, 0.5) }
}

const inventoryCount: Icon = {
  name: 'inventory-count',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 252], s: [92, 92], shapes: [] },
    {
      id: 'shelf',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(SHELF.x, -130, 18, 290, 6), fill: 'deep', depth: 0.8 },
        { d: rect(SHELF.x + SHELF.w - 18, -130, 18, 290, 6), fill: 'deep', depth: 0.8 },
        ...SHELVES.map((y): Shape => ({ d: rect(SHELF.x, y, SHELF.w, 20, 6), fill: 'deep', depth: 1 })),
        { d: rect(TAG.x, TAG.y, TAG.w, TAG.h, 18), fill: 'white', depth: 0.6 },
        { d: COUNT, line: 7 },
      ],
    },
    ...BOXES.map(box),
    ...BOXES.map(tick),
    glow('root', [200, -200], 22, popIn(DONE, RESET - 8)),
    glow('root', [-210, -150], 15, popIn(DONE + 6, RESET - 2)),
  ],
}

export default inventoryCount
