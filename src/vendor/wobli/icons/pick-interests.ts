// Pick Interests
import { ellipse, line, pill, rect } from '../engine.ts'
import { IN, POP, SOFT } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, check, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Vec } from '../engine.ts'

// An onboarding card offers six topic chips. The pointer taps three of them, one after another: each sinks and fills with
// colour, a check beside its dot. With the third picked the continue button fills in. After a hold the picks empty, the button
// greys and the pointer leaves the way it came.
const CARD = { x: -160, y: -176, w: 320, h: 352 }
const CHIP_W = 128
const CHIP_H = 50
const COLS = [-140, 12] // each column's left edge
const ROWS_Y = [-96, -30, 36] // each row's top
const DOTS: ReadonlyArray<Shape['fill']> = ['hot', 'gold', 'ok', 'main', 'gold', 'hot']
const PICKS = [0, 3, 4] // the chips the pointer taps, in order
const BUTTON = { x: CARD.x + 30, y: 110, w: CARD.w - 60, h: 46 }
const ARRIVE = 24 // the pointer reaches the first chip
const STEP = 22
const MOVE = 12
const tap = (k: number) => ARRIVE + k * STEP
const READY = tap(PICKS.length - 1) + 12 // the button fills
const CLEAR = 132
const LEAVE = 128
const chipAt = (i: number) => ({ x: COLS[i % 2], y: ROWS_Y[Math.floor(i / 2)] })
const centre = (i: number): Vec => [chipAt(i).x + CHIP_W / 2, chipAt(i).y + CHIP_H / 2]

const chipShapes = (i: number, fill: Shape['fill'], picked: boolean): ReadonlyArray<Shape> => {
  const { x, y } = chipAt(i)
  const dot: Vec = [x + 26, y + CHIP_H / 2]
  return [
    { d: pill(x, y, CHIP_W, CHIP_H), fill, depth: 0.5 },
    ...(picked ? [{ d: ellipse(dot[0], dot[1], 13), fill: 'white' as const, line: 4 }, { d: check(dot, 13), line: 4, round: true }] : [{ d: ellipse(dot[0], dot[1], 11), fill: DOTS[i], line: 4 }]),
    { d: line([x + 50, y + CHIP_H / 2], [x + CHIP_W - 24, y + CHIP_H / 2]), line: 5, round: true },
  ]
}

const sink = (t: number) => outAndBack<Vec>([0, 0], [0, 6], t - 2, 6, t + 6, 10)
const chip = (i: number): Layer => {
  const k = PICKS.indexOf(i)
  return { parent: 'face', m: k >= 0 ? { p: sink(tap(k)) } : undefined, shapes: chipShapes(i, 'white', false) }
}
const picked = (i: number, k: number): Layer => ({
  parent: 'face',
  a: centre(i),
  p: centre(i),
  s: popScale(tap(k), CLEAR + (PICKS.length - 1 - k) * 4),
  m: { p: sink(tap(k)) },
  shapes: chipShapes(i, 'main', true),
})

// the pointer: in from the corner, chip to chip, out the way it came
const REST: Vec = [140, 130]
const pointerPath: Array<Key<Vec>> = [
  [ARRIVE - 20, REST, SOFT],
  ...PICKS.flatMap((i, k): ReadonlyArray<Key<Vec>> => {
    const at = facePoint(centre(i)[0] + 20, centre(i)[1] + 10)
    return [[tap(k) - (k ? MOVE : 0), k ? facePoint(centre(PICKS[k - 1])[0] + 20, centre(PICKS[k - 1])[1] + 10) : at, k ? SOFT : 0], [tap(k), at, 0]]
  }),
  [LEAVE, facePoint(centre(PICKS[PICKS.length - 1])[0] + 20, centre(PICKS[PICKS.length - 1])[1] + 10), IN],
  [LEAVE + 22, REST],
]
// the first move in lands exactly on the first tap
pointerPath[0] = [tap(0) - 20, REST, SOFT]

const pickInterests: Icon = {
  name: 'pick-interests',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 256], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'paper', depth: 1 },
        { d: line([CARD.x + 30, CARD.y + 38], [CARD.x + 150, CARD.y + 38]), line: 8, round: true },
        { d: rect(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h, 16), fill: 'grey', depth: 0.4 },
      ],
    },
    ...Array.from({ length: 6 }, (_, i) => chip(i)),
    ...PICKS.map(picked),
    // the continue button fills in from its middle once three are picked
    {
      parent: 'face',
      a: [0, BUTTON.y + BUTTON.h / 2],
      p: [0, BUTTON.y + BUTTON.h / 2],
      s: [[READY, [0, 100], POP], [READY + 14, [100, 100], 0], [CLEAR - 6, [100, 100], IN], [CLEAR + 8, [0, 100]]],
      shapes: [{ d: rect(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h, 16), fill: 'ok', depth: 0.4 }, { d: line([-40, BUTTON.y + BUTTON.h / 2], [40, BUTTON.y + BUTTON.h / 2]), line: 6, round: true }],
    },
    {
      parent: 'root',
      m: { p: pointerPath, s: popScale(tap(0) - 24, LEAVE + 14) },
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [-190, -170], 20, popIn(READY + 4, CLEAR - 16)),
    glow('root', [190, -120], 14, popIn(READY + 10, CLEAR - 10)),
  ],
}

export default pickInterests
