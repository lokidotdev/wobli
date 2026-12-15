// Transaction Feed
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A banking card with a list of recent transactions. New ones arrive at the top one at a time: each slides in from above and
// pushes the list down, a payment in green and spends in pink, with a sparkle on the last. After the hold the list slides back
// up and the three new rows leave the way they came.
const VIEW = { x: -150, y: -110, w: 300, h: 246 }
const ROW_H = 62
const ROWS = 7 // three new rows waiting above the view, four already in it
const NEW = 3
const ARRIVE = [12, 30, 48] // each new row slides in
const STEP = 14
const LAST = ARRIVE[NEW - 1] + STEP
const BACK = 132 // the list slides back up
const BACK_LEN = 26

// the list's offset: one row down at each arrival, and back up in one move after the hold
const LIST: Track<Vec> = [
  ...ARRIVE.flatMap((t, i): ReadonlyArray<Key<Vec>> => [[t, [0, i * ROW_H], SOFT], [t + STEP, [0, (i + 1) * ROW_H], 0]]),
  [BACK, [0, NEW * ROW_H], IN],
  [BACK + BACK_LEN, [0, 0]],
]

// row k from the top of the list; the first NEW wait above the view
const KINDS: ReadonlyArray<Shape['fill']> = ['hot', 'ok', 'hot', 'grey', 'grey', 'grey', 'grey']
const row = (k: number): ReadonlyArray<Shape> => {
  const y = VIEW.y + 10 + (k - NEW) * ROW_H
  const fresh = k < NEW
  return [
    { d: rect(VIEW.x + 10, y, VIEW.w - 20, ROW_H - 10, 14), fill: fresh ? 'white' : 'paper', depth: 0.3 },
    { d: ellipse(VIEW.x + 40, y + (ROW_H - 10) / 2, 15), fill: KINDS[k], depth: 0.2 },
    { d: line([VIEW.x + 68, y + 18], [VIEW.x + (k % 2 ? 150 : 170), y + 18]), line: 5, round: true },
    { d: line([VIEW.x + 68, y + 36], [VIEW.x + 120, y + 36]), line: 3, round: true },
    { d: rect(VIEW.x + VIEW.w - 86, y + 13, 62, 26, 13), fill: fresh ? KINDS[k] : 'white', depth: 0.2 },
  ]
}

const transactionFeed: Icon = {
  name: 'transaction-feed',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -180, 352, 340, 28), fill: 'deep', depth: 1 },
        { d: line([-150, -146], [-40, -146]), line: 8, round: true },
        { d: ellipse(136, -146, 14), fill: 'white' },
      ],
    },
    { id: 'view', parent: 'card', shapes: [{ d: rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h, 18), fill: 'tint', depth: 0.2 }] },
    { parent: 'card', clip: 'view', p: LIST, shapes: Array.from({ length: ROWS }, (_, k) => row(k)).flat() },
    glow('root', [190, -200], 22, popIn(LAST, BACK - 8)),
    glow('root', [-210, -80], 15, popIn(LAST + 6, BACK - 2)),
  ],
}

export default transactionFeed
