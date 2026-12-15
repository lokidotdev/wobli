// Dice Roll
import { poly, view } from '../engine.ts'
import { OUT } from '../motions.ts'
import { EXT, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A pair of dice is thrown onto a felt mat. Each one tumbles in along an arc, spinning as it comes and slowing as it lands, the
// second a beat behind the first, and the mat takes each landing; a sparkle answers the second. After the hold the dice shrink
// away, ready to be thrown again.
type P3 = readonly [number, number, number]
const cam = view(28, 30) // the house view, as the loading cube draws its cubes
const face = (pts: ReadonlyArray<P3>) => poly(pts.map(cam), 4)
const C = 92 // a die's side

// a pip: a small disc lying on a die face, from its centre and the face's two in-plane directions
const pip = ([x, y, z]: P3, u: P3, v: P3, r = 9): string =>
  poly(
    Array.from({ length: 12 }, (_, i): Vec => {
      const [c, s] = [Math.cos((i / 12) * Math.PI * 2) * r, Math.sin((i / 12) * Math.PI * 2) * r]
      return cam([x + u[0] * c + v[0] * s, y + u[1] * c + v[1] * s, z + u[2] * c + v[2] * s])
    }),
  )
// pip layouts on a face's own -1..1 grid
const PIPS: Record<number, ReadonlyArray<Vec>> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}
const SPREAD = C * 0.26

// a die standing on the mat at x y: the top and the two sides a viewer sees, each with its pips
const die = ([cx, cy]: Vec, top: number, left: number, right: number): ReadonlyArray<Shape> => {
  const [x0, x1, y0, y1, z1] = [cx - C / 2, cx + C / 2, cy - C / 2, cy + C / 2, C]
  const pips = (n: number, mid: P3, u: P3, v: P3) => PIPS[n].map(([a, b]): Shape => ({ d: pip([mid[0] + (u[0] * a + v[0] * b) * SPREAD, mid[1] + (u[1] * a + v[1] * b) * SPREAD, mid[2] + (u[2] * a + v[2] * b) * SPREAD], u, v), fill: 'ink', line: false }))
  return [
    { d: face([[x0, y0, 0], [x0, y1, 0], [x0, y1, z1], [x0, y0, z1]]), fill: 'grey' },
    ...pips(left, [x0, cy, C / 2], [0, 1, 0], [0, 0, -1]),
    { d: face([[x0, y0, 0], [x1, y0, 0], [x1, y0, z1], [x0, y0, z1]]), fill: 'paper' },
    ...pips(right, [cx, y0, C / 2], [-1, 0, 0], [0, 0, -1]),
    { d: face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]), fill: 'white' },
    ...pips(top, [cx, cy, z1], [0, 1, 0], [-1, 0, 0]),
  ]
}

const MAT = 230
const mat: Shape = { d: face([[-MAT, -MAT, 0], [MAT, -MAT, 0], [MAT, MAT, 0], [-MAT, MAT, 0]].map(([x, y, z]): P3 => [x * 0.62, y, z])), fill: 'ok', depth: 1 }

// each die: where it rests, its faces, and when it is thrown; listed far one first so the near one draws over it
const DICE: ReadonlyArray<readonly [Vec, readonly [number, number, number], number]> = [
  [[-50, 70], [6, 2, 4], 20],
  [[56, -76], [5, 3, 1], 10],
]
const FLY = 30 // frames from the throw to the landing
const GONE = 138
const LAND = Math.max(...DICE.map(([, , t]) => t + FLY)) // the second die lands
const FROM: Vec = [-150, -150] // the dice come in from up and left

const throwOf = ([rest, [top, left, right], t]: (typeof DICE)[number], i: number): Layer => {
  const mid = cam([rest[0], rest[1], C / 2])
  return {
    parent: 'root',
    a: mid,
    p: [[t, [mid[0] + FROM[0] + i * 40, mid[1] + FROM[1]], OUT, [[40, -60], [-20, -40]]], [t + FLY, mid]],
    r: [[t, -300 + i * 60, OUT], [t + FLY, 0]],
    s: popScale(t - 4, GONE + i * 4),
    shapes: die(rest, top, left, right),
  }
}

const diceRoll: Icon = {
  name: 'dice-roll',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 300], s: [92, 92], shapes: [] },
    { parent: 'root', m: DICE.map(([, , t]) => hit(t + FLY, [0, 5], 0.5)), shapes: [mat] },
    ...DICE.map(throwOf),
    glow('root', [170, -190], 22, popIn(LAND + 2, GONE - 10)),
    glow('root', [-190, -120], 15, popIn(LAND + 8, GONE - 4)),
  ],
}

export default diceRoll
