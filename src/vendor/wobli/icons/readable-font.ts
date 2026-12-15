// Readable Font
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, aaGlyph, glow, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A page set in a fussy script: every word a tight, slanted scribble. The font badge spins, and row by row from the top the
// scribbles straighten out into clean, even words, a sparkle landing when the last row settles. After the hold the badge
// spins back and the rows curl up into the script again, last row first.
const PAGE = { x: -196, y: -170, w: 340, h: 320 }
const BADGE: Vec = [PAGE.x + PAGE.w - 8, PAGE.y + 10]
const ROWS: ReadonlyArray<ReadonlyArray<number>> = [
  [100, 70, 46],
  [70, 120, 26],
  [140, 96],
  [60, 80, 76],
  [120, 56],
]
const TOP = PAGE.y + 104
const PITCH = 44
const LEFT = PAGE.x + 36 // each row's words, gaps included, stay inside PAGE.w - 72
const GAP = 22
const POINTS = 13 // every word is one polyline of this many points, in both faces, so each morphs into the other

const ON = 16 // the badge spins
const FIRST = ON + 8
const LAG = 6
const LEN = 16
const OFF = 120
const backAt = (r: number) => OFF + 8 + (ROWS.length - 1 - r) * LAG
const DONE = FIRST + (ROWS.length - 1) * LAG + LEN

// a word from x0 to x1 on baseline y: scribbled, a slanted wave of tight loops; clear, a straight even stroke
const word = (x0: number, x1: number, y: number, scribble: boolean): string =>
  line(
    ...Array.from({ length: POINTS }, (_, k): Vec => {
      const u = k / (POINTS - 1)
      const x = x0 + (x1 - x0) * u
      return scribble ? [x + 6 * Math.cos(u * Math.PI * 8), y - 10 * Math.sin(u * Math.PI * 8) - 6 * u] : [x, y]
    }),
  )

const words = (r: number): ReadonlyArray<Shape> => {
  const y = TOP + r * PITCH
  let x = LEFT
  return ROWS[r].map((w) => {
    const [x0, x1] = [x, x + w]
    x = x1 + GAP
    const d: Track<string> = [
      [FIRST + r * LAG, word(x0, x1, y, true), SOFT],
      [FIRST + r * LAG + LEN, word(x0, x1, y, false), 0],
      [backAt(r), word(x0, x1, y, false), IN],
      [backAt(r) + LEN, word(x0, x1, y, true)],
    ] as Array<Key<string>>
    return { d, line: 8, round: true }
  })
}

const readableFont: Icon = {
  name: 'readable-font',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [{ d: rect(PAGE.x, PAGE.y, PAGE.w, PAGE.h, 24), fill: 'white', depth: 1 }, { d: rect(LEFT, PAGE.y + 34, 150, 30, 15), fill: 'main', depth: 0.3 }] },
    { parent: 'face', shapes: ROWS.flatMap((_, r) => words(r)) },
    {
      parent: 'face',
      p: BADGE,
      r: [...springTurn(360, ON, 0.6), ...springTurn(0, OFF, 0.6, 360)] as Track<number>,
      shapes: [{ d: ellipse(0, 0, 42), fill: 'gold', depth: 0.7 }, ...aaGlyph([0, 0])],
    },
    glow('root', [-226, -196], 18, popIn(DONE + 4, OFF - 8)),
    glow('root', [214, 150], 14, popIn(DONE + 10, OFF - 2)),
  ],
}

export default readableFont
