// Seat Picker
import { line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, check, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A seat map lies on the table, the stage across its top and a few seats already taken. The pointer glides in and taps a
// free seat, which turns to the booking colour, then the one beside it; the book button lights up under the pair with a
// check. After the hold the pointer leaves the way it came and the picks clear, last first.
const COLS = 5
const ROWS = 4
const SEAT = 44
const GAP = 14
const GRID = { x: -((COLS * SEAT + (COLS - 1) * GAP) / 2), y: -110 }
const seatAt = (c: number, r: number): Vec => [GRID.x + c * (SEAT + GAP) + SEAT / 2, GRID.y + r * (SEAT + GAP) + SEAT / 2]
const TAKEN = ['0,0', '1,0', '4,1', '0,2', '3,3', '4,3']
const PICKS: ReadonlyArray<Vec> = [seatAt(2, 2), seatAt(3, 2)]
const BTN: Vec = [0, 150]

const ARRIVE = 4 // the pointer sets off
const TAPS = [24, 42] // it taps each seat
const BOOK = TAPS[1] + 14 // the button lights
const LEAVE = BOOK + 10 // the pointer leaves
const CLEAR = 134

const seat = (c: number, r: number, fill: Shape['fill']): ReadonlyArray<Shape> => {
  const [x, y] = seatAt(c, r)
  return [
    { d: rect(x - SEAT / 2, y - SEAT / 2, SEAT, 14, 6), fill, depth: 0.4 },
    { d: rect(x - SEAT / 2, y - SEAT / 2 + 12, SEAT, SEAT - 12, 10), fill, depth: 0.4 },
  ]
}

const pick = (c: Vec, i: number): Layer => ({
  parent: 'map',
  a: c,
  p: c,
  s: popScale(TAPS[i] + 2, CLEAR + (1 - i) * 5),
  shapes: [
    { d: rect(c[0] - SEAT / 2, c[1] - SEAT / 2, SEAT, 14, 6), fill: 'main', depth: 0.5 },
    { d: rect(c[0] - SEAT / 2, c[1] - SEAT / 2 + 12, SEAT, SEAT - 12, 10), fill: 'main', depth: 0.5 },
  ],
})

// the pointer's path: in to the first seat, across to the second, back out, in the untilted root's space
const at = (v: Vec): Vec => facePoint(v[0] + 6, v[1] + 8)
const START: Vec = [140, 150]
const rel = (v: Vec): Vec => [v[0] - START[0], v[1] - START[1]]
const POINTER: Track<Vec> = [
  [ARRIVE, [0, 0], SOFT],
  [TAPS[0] - 4, rel(at(PICKS[0])), 0],
  [TAPS[0] + 4, rel(at(PICKS[0])), SOFT],
  [TAPS[1] - 4, rel(at(PICKS[1])), 0],
  [LEAVE, rel(at(PICKS[1])), IN],
  [LEAVE + 20, [0, 0]],
]

const seatPicker: Icon = {
  name: 'seat-picker',
  frames: 180,
  still: LEAVE + 50,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], s: [96, 96], shapes: [] },
    {
      id: 'map',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-180, -190, 360, 390, 30), fill: 'white', depth: 1 },
        { d: pill(-120, -166, 240, 24), fill: 'deep', depth: 0.3 },
        ...Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)] as const).flatMap(([c, r]) => seat(c, r, TAKEN.includes(`${c},${r}`) ? 'grey' : 'tint')),
      ],
    },
    ...PICKS.map(pick),
    // the book button: lights up under the pair
    { parent: 'map', shapes: [{ d: pill(BTN[0] - 110, BTN[1] - 24, 220, 48), fill: 'grey', depth: 0.4 }, { d: line([BTN[0] - 34, BTN[1]], [BTN[0] + 34, BTN[1]]), line: 5, round: true }] },
    {
      parent: 'map',
      a: BTN,
      p: BTN,
      s: outAndBack<Vec>([0, 100], [100, 100], BOOK, 12, CLEAR - 8, 12),
      ip: BOOK,
      op: CLEAR + 5,
      shapes: [{ d: pill(BTN[0] - 110, BTN[1] - 24, 220, 48), fill: 'ok', depth: 0.45 }, { d: check(BTN, 26), line: 6 }],
    },
    // the pointer
    {
      parent: 'root',
      p: START,
      m: [{ p: POINTER }, ...TAPS.map((t) => ({ s: outAndBack<Vec>([100, 100], [86, 86], t - 4, 4, t, 4) }))],
      s: popScale(ARRIVE - 4, LEAVE + 16),
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [190, -190], 22, popIn(BOOK + 4, CLEAR - 10)),
    glow('root', [-210, 40], 15, popIn(BOOK + 10, CLEAR - 6)),
  ],
}

export default seatPicker
