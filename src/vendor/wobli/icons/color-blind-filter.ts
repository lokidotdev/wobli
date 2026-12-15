// Color Blind Filter
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// Three palette cards in a row, red, green and pink: two of them hard to tell apart for many eyes. The filter's eye badge
// blinks, and the cards flip over one after another, coming round in tones that stay distinct: gold, blue and grey. A
// sparkle lands. After the hold the eye blinks again and the cards flip back to their first colours, last first.
const CARDS: ReadonlyArray<Vec> = [
  [-150, -10],
  [0, -10],
  [150, -10],
]
const CARD = { w: 122, h: 176 }
const BEFORE: ReadonlyArray<Shape['fill']> = ['hot', 'ok', 'main']
const AFTER: ReadonlyArray<Shape['fill']> = ['gold', 'deep', 'grey']
const EYE: Vec = [0, -196]

const BLINK = 12
const OFF_BLINK = 116
const FLIP = 6 // frames for each half of a flip
const LAG = 8
const flipAt = (i: number) => BLINK + 10 + i * LAG
const backAt = (i: number) => OFF_BLINK + 10 + (CARDS.length - 1 - i) * LAG
const DONE = flipAt(CARDS.length - 1) + FLIP * 2

const flip = (t: number): Track<Vec> => [[t, [100, 100], IN], [t + FLIP, [0, 100], SOFT], [t + FLIP * 2, [100, 100]]]

const face = ([x, y]: Vec, fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: rect(x - CARD.w / 2, y - CARD.h / 2, CARD.w, CARD.h, 20), fill: 'white', depth: 0.8 },
  { d: rect(x - CARD.w / 2 + 12, y - CARD.h / 2 + 12, CARD.w - 24, 96, 14), fill, depth: 0.2 },
  { d: line([x - 40, y + 50], [x + 40, y + 50]), line: 7, round: true },
  { d: line([x - 40, y + 70], [x + 10, y + 70]), line: 5, round: true },
]

const card = (i: number): ReadonlyArray<Layer> => {
  const id = `card${i}`
  return [
    { id, parent: 'face', a: CARDS[i], p: CARDS[i], s: [...flip(flipAt(i)), ...flip(backAt(i))], shapes: [] },
    { parent: id, op: flipAt(i) + FLIP, shapes: face(CARDS[i], BEFORE[i]) },
    { parent: id, ip: flipAt(i) + FLIP, op: backAt(i) + FLIP, shapes: face(CARDS[i], AFTER[i]) },
    { parent: id, ip: backAt(i) + FLIP, shapes: face(CARDS[i], BEFORE[i]) },
  ]
}

const blink = (t: number): Track<Vec> => outAndBack<Vec>([100, 100], [100, 8], t, 4, t + 5, 5)

const colorBlindFilter: Icon = {
  name: 'color-blind-filter',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [256, 272], s: [92, 92], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    ...CARDS.flatMap((_, i) => card(i)),
    // the eye badge: blinks to switch the filter each way
    { parent: 'face', p: EYE, shapes: [{ d: ellipse(0, 0, 58, 40), fill: 'paper', depth: 0.7 }] },
    {
      parent: 'face',
      p: EYE,
      s: [...blink(BLINK), ...blink(OFF_BLINK)],
      shapes: [
        { d: ellipse(0, 0, 42, 24), fill: 'white', depth: 0.3 },
        { d: ellipse(0, 0, 15), fill: 'deep', depth: 0.2 },
      ],
    },
    glow('root', [-216, -190], 18, popIn(DONE + 4, OFF_BLINK - 8)),
    glow('root', [204, 150], 14, popIn(DONE + 10, OFF_BLINK - 2)),
  ],
}

export default colorBlindFilter
