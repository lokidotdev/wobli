// AI Search Answer
import { ellipse, line, pill, rect, star } from '../engine.ts'
import { IN, POP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Ease, Icon, Layer, Shape, Vec } from '../engine.ts'

// A search bar: the query types itself in and the spark on the bar turns. An answer card unrolls down from under the bar, its
// lines write out one after another beside a spark, and three source chips pop in along its foot. After a hold the chips and
// lines go, the card rolls back up and the query clears.
const BAR = { x: -176, y: -176, w: 352, h: 64 }
const CARD = { x: -160, y: -94, w: 320, h: 260 }
const LINES = [
  { y: -38, w: 210 },
  { y: -4, w: 250 },
  { y: 30, w: 230 },
  { y: 64, w: 140 },
]
const CHIPS: ReadonlyArray<{ x: number; fill: Shape['fill'] }> = [
  { x: CARD.x + 22, fill: 'hot' },
  { x: CARD.x + 120, fill: 'ok' },
  { x: CARD.x + 218, fill: 'gold' },
]
const SPARK: Vec = [BAR.x + BAR.w - 34, BAR.y + BAR.h / 2]
const LINEAR: Ease = [0, 0, 1, 1]
const TYPE = 6 // the query starts typing
const TYPED = TYPE + 20
const OPEN = TYPED + 6 // the card unrolls
const OPEN_LEN = 16
const WRITE = OPEN + OPEN_LEN // the first answer line writes
const WRITE_STEP = 8
const CHIP = WRITE + LINES.length * WRITE_STEP + 4 // the first chip
const CLEAR = 126
const FOLD = CLEAR + 18 // the card rolls up
const writeOut = (i: number) => WRITE + i * WRITE_STEP

const answerLine = ({ y, w }: (typeof LINES)[number], i: number): Layer => ({
  parent: 'card',
  shapes: [{ d: line([CARD.x + 72, y], [CARD.x + 72 + w - 72, y]), line: 6, round: true, trim: outAndBack(0, 1, writeOut(i), 10, CLEAR + (LINES.length - 1 - i) * 3, 8) }],
})
const chip = ({ x, fill }: (typeof CHIPS)[number], i: number): Layer => {
  const c: Vec = [x + 40, CARD.y + CARD.h - 40]
  return {
    parent: 'card',
    a: c,
    p: c,
    s: popScale(CHIP + i * 6, CLEAR + (CHIPS.length - 1 - i) * 3),
    shapes: [{ d: pill(x, c[1] - 18, 80, 36), fill: 'white', depth: 0.5 }, { d: ellipse(x + 20, c[1], 8), fill, line: 4 }, { d: line([x + 36, c[1]], [x + 62, c[1]]), line: 5, round: true }],
  }
}

const aiSearchAnswer: Icon = {
  name: 'ai-search-answer',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [94, 94], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the answer card: unrolls down from under the bar
    {
      id: 'card',
      parent: 'face',
      a: [0, CARD.y],
      p: [0, CARD.y],
      s: [[OPEN, [100, 0], SOFT], [OPEN + OPEN_LEN, [100, 100], 0], [FOLD, [100, 100], IN], [FOLD + OPEN_LEN, [100, 0]]],
      shapes: [{ d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'paper', depth: 0.9 }, { d: star(CARD.x + 38, LINES[0].y + 4, 20, 0.36, 4, 2), fill: 'main', depth: 0.4 }],
    },
    ...LINES.map(answerLine),
    ...CHIPS.map(chip),
    // the bar: the query types in, the spark turns
    {
      parent: 'face',
      shapes: [
        { d: rect(BAR.x, BAR.y, BAR.w, BAR.h, 32), fill: 'white', depth: 1 },
        { d: ellipse(BAR.x + 38, BAR.y + 28, 13), line: 6 },
        { d: line([BAR.x + 48, BAR.y + 38], [BAR.x + 56, BAR.y + 46]), line: 6, round: true },
      ],
    },
    { parent: 'face', a: [BAR.x + 72, 0], p: [BAR.x + 72, 0], s: [[TYPE, [0, 100], LINEAR], [TYPED, [100, 100], 0], [FOLD + 8, [100, 100], IN], [FOLD + 20, [0, 100]]], shapes: [{ d: line([BAR.x + 72, BAR.y + BAR.h / 2], [BAR.x + 230, BAR.y + BAR.h / 2]), line: 6, round: true }] },
    { parent: 'face', a: SPARK, p: SPARK, m: { r: [[TYPED, 0, POP], [TYPED + 24, 180]], loop: 180 }, shapes: [{ d: star(SPARK[0], SPARK[1], 22, 0.36, 4, 2), fill: 'gold', depth: 0.4 }] },
    glow('root', [-190, -40], 18, popIn(CHIP + 10, CLEAR - 16)),
    glow('root', [196, -200], 14, popIn(CHIP + 16, CLEAR - 10)),
  ],
}

export default aiSearchAnswer
