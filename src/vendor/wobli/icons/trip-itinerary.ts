// Trip Itinerary
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A planner board lies on the table with an empty timeline down its left side. The line draws itself down, then the day
// cards slide in from the right one after another, each landing beside its stop on the line as the stop pops on: the
// flight, the hotel, the sights. After the hold the cards slide back out last first, the stops go and the line rolls up.
const BOARD = { x: -150, y: -170, w: 300, h: 340 }
const LINE_X = -112
const DAYS = [-104, -10, 84] // each card's top edge
const CARD = { x: -82, w: 208, h: 66 }
const TAGS: ReadonlyArray<Shape['fill']> = ['main', 'gold', 'ok']
const FROM: Vec = [96, 0] // where the cards slide in from

const DRAW = 6 // the line draws down
const DRAW_LEN = 18
const FIRST = 18 // the first card sets off
const GAP = 12
const LEN = 22
const OUT = 132 // the last card leaves first
const OUT_GAP = 6
const OUT_LEN = 16
const ROLL = OUT + OUT_GAP * 2 + OUT_LEN // the line rolls up

const stop = (i: number): Layer => {
  const c: Vec = [LINE_X, DAYS[i] + CARD.h / 2]
  return { parent: 'board', a: c, p: c, s: popScale(FIRST + i * GAP + LEN - 4, OUT + (2 - i) * OUT_GAP + 4), shapes: [{ d: ellipse(c[0], c[1], 13), fill: TAGS[i], depth: 0.5 }] }
}

// a card's badge: a plane's wing, a bed, a pin, each from a few strokes
const badge = (i: number, x: number, y: number): ReadonlyArray<Shape> =>
  [
    [{ d: line([x - 12, y + 4], [x + 12, y - 8]), line: 5, round: true }, { d: line([x - 4, y - 6], [x + 4, y + 8]), line: 5, round: true }],
    [{ d: line([x - 13, y - 8], [x - 13, y + 10]), line: 5, round: true }, { d: line([x - 13, y + 4], [x + 13, y + 4]), line: 5, round: true }, { d: ellipse(x - 3, y - 4, 4), fill: 'ink', line: false }],
    [{ d: ellipse(x, y - 4, 9), line: 5 }, { d: line([x, y + 5], [x, y + 13]), line: 5, round: true }],
  ][i] as ReadonlyArray<Shape>

const card = (i: number): Layer => {
  const y = DAYS[i]
  const t = FIRST + i * GAP
  return {
    parent: 'board',
    a: [CARD.x + CARD.w / 2, y + CARD.h / 2],
    p: [CARD.x + CARD.w / 2, y + CARD.h / 2],
    m: { p: outAndBack<Vec>(FROM, [0, 0], t, LEN, OUT + (2 - i) * OUT_GAP, OUT_LEN) },
    s: popScale(t - 6, OUT + (2 - i) * OUT_GAP + OUT_LEN - 10),
    shapes: [
      { d: rect(CARD.x, y, CARD.w, CARD.h, 16), fill: 'white', depth: 0.6 },
      { d: rect(CARD.x + 10, y + 10, 46, 46, 12), fill: TAGS[i], depth: 0.3 },
      ...badge(i, CARD.x + 33, y + 33),
      { d: line([CARD.x + 76, y + 24], [CARD.x + CARD.w - 24 - i * 18, y + 24]), round: true },
      { d: line([CARD.x + 76, y + 44], [CARD.x + CARD.w - 64, y + 44]), line: 4, round: true },
    ],
  }
}

const tripItinerary: Icon = {
  name: 'trip-itinerary',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [238, 258], s: [92, 92], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 30), fill: 'tint', depth: 1 },
        { d: pill(BOARD.x + 26, BOARD.y + 24, 128, 24), fill: 'deep', line: 4 },
      ],
    },
    {
      parent: 'board',
      shapes: [{ d: line([LINE_X, DAYS[0] - 14], [LINE_X, DAYS[2] + CARD.h + 14]), line: 6, round: true, trim: outAndBack(0, 1, DRAW, DRAW_LEN, ROLL, DRAW_LEN) }],
    },
    ...[0, 1, 2].map(stop),
    ...[0, 1, 2].map(card),
    glow('root', [176, -170], 24, popIn(FIRST + GAP * 2 + LEN, OUT - 10)),
    glow('root', [-196, 120], 15, popIn(FIRST + GAP * 2 + LEN + 6, OUT - 6)),
  ],
}

export default tripItinerary
