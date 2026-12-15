// AI Rewrite
import { line, pill, rect, spark, star } from '../engine.ts'
import { EASY, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A card of text lies under its spark-marked header. A gold star lifts off the header and runs along the lines like a caret,
// one line after another; each word it passes rewrites itself to a new length, and the word that changed most lights up
// in a pill. The star settles home with a sparkle. After the hold the words slide back, last line first, ready to go again.
const CARD = { x: -170, y: -124, w: 340, h: 248 }
const LEFT = -144
const RIGHT = 144
const ROWS = [-24, 24, 72]
// each line is two words: [start, end] of each, before and after the rewrite
const OLD: ReadonlyArray<ReadonlyArray<Vec>> = [[[LEFT, -40], [-20, 64]], [[LEFT, 6], [26, 118]], [[LEFT, -92], [-72, 24]]]
const NEW: ReadonlyArray<ReadonlyArray<Vec>> = [[[LEFT, -84], [-64, 128]], [[LEFT, -64], [-40, 44]], [[LEFT, -20], [0, 84]]]
const PILL = 1 // the line whose second word lights up
const HOME: Vec = [128, -98] // the star's rest, on the header row

const LIFT = 12 // the star lifts off the header
const REACH = 12 // frames to the first line
const ACROSS = 16 // frames along one line
const STEP = 6 // frames down to the next line's start
const LINE_AT = (j: number) => LIFT + REACH + j * (ACROSS + STEP)
const DONE = LINE_AT(ROWS.length - 1) + ACROSS // the last word is written
const HOMED = DONE + 14
const REVERT = 140 // the words slide back, last line first
const MORPH = 8

const x2t = (j: number, x: number) => Math.round(LINE_AT(j) + ((x - LEFT) / (RIGHT - LEFT)) * ACROSS)

// the caret's path, as moves from its rest: over to the first line, along each, down to the next, then home. The star rides
// the untilted root so it stays upright; facePoint lays the moves along the card.
const REST = facePoint(...HOME)
const along = (x: number, y: number): Vec => {
  const [px, py] = facePoint(x, y)
  return [px - REST[0], py - REST[1]]
}
const CARET: Track<Vec> = [
  [LIFT, [0, 0], SOFT],
  ...ROWS.flatMap((y, j): ReadonlyArray<Key<Vec>> => [
    [LINE_AT(j), along(LEFT - 10, y - 26), EASY],
    [LINE_AT(j) + ACROSS, along(RIGHT, y - 26), j === ROWS.length - 1 ? SOFT : EASY],
  ]),
  [HOMED, [0, 0]],
]

const word = (j: number, k: number): Shape => {
  const [a, b] = [OLD[j][k], NEW[j][k]]
  const y = ROWS[j]
  return {
    d: outAndBack(line([a[0], y], [a[1], y]), line([b[0], y], [b[1], y]), x2t(j, (a[0] + b[0]) / 2), MORPH, REVERT + (ROWS.length - 1 - j) * 4, 10),
    line: 9,
    round: true,
  }
}

const highlight = (): Layer => {
  const [x0, x1] = NEW[PILL][1]
  const c: Vec = [(x0 + x1) / 2, ROWS[PILL]]
  return {
    parent: 'card',
    a: c,
    p: c,
    s: popScale(x2t(PILL, x1), REVERT),
    shapes: [{ d: pill(x0 - 20, c[1] - 21, x1 - x0 + 40, 42), fill: 'main', depth: 0.25 }],
  }
}

const aiRewrite: Icon = {
  name: 'ai-rewrite',
  frames: 180,
  still: 112,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 262], s: [102, 102], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 24), fill: 'white', depth: 1 },
        { d: rect(LEFT, -100, 128, 38, 12), fill: 'deep', depth: 0.3 },
        { d: spark(LEFT + 22, -81, 11), fill: 'white', line: 3 },
        { d: pill(LEFT + 42, -86, 64, 10), fill: 'white', line: 3 },
      ],
    },
    highlight(),
    { parent: 'card', shapes: ROWS.flatMap((_, j) => [word(j, 0), word(j, 1)]) },
    // the caret star, upright, runs the lines and comes home
    {
      parent: 'root',
      p: REST,
      m: { p: CARET, r: [[LIFT, 0, EASY], [HOMED, 90]] },
      shapes: [{ d: star(0, 0, 30, 0.4, 4, 2), fill: 'gold', depth: 0.5 }],
    },
    glow('root', [178, -150], 24, popIn(DONE + 2, REVERT - 8)),
    glow('root', [-186, 96], 15, popIn(DONE + 8, REVERT - 4)),
  ],
}

export default aiRewrite
