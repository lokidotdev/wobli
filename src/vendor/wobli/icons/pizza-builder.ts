// Pizza Builder
import { ellipse, ring } from '../engine.ts'
import { IN } from '../motions.ts'
import { EXT, FACE, LINE, facePoint, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A pizza base lies sauced and bare. Toppings drop onto it one after another, pepperoni first, then olives and leaves, each
// falling on an ease in and landing flat; the base takes every hit. A sparkle answers the last. After the hold the toppings pop
// away, last on first off, and the bare base loops.
const R = 150 // the base's radius on the face
const DROP = 12 // the first topping lets go
const DROP_GAP = 6
const FALL = 16
const HEIGHT = 170 // how far above the base each topping falls from
const CLEAR = 132 // the toppings pop away, last first
const CLEAR_GAP = 3

// what lands where on the base, in the order it drops
type Topping = readonly [Vec, 'pepperoni' | 'olive' | 'leaf', number]
const TOPPINGS: ReadonlyArray<Topping> = [
  [[-58, -54], 'pepperoni', 0],
  [[52, -64], 'pepperoni', 0],
  [[4, 6], 'pepperoni', 0],
  [[-66, 58], 'pepperoni', 0],
  [[66, 50], 'pepperoni', 0],
  [[-6, -92], 'olive', 0],
  [[-92, 0], 'olive', 0],
  [[94, -6], 'leaf', 30],
  [[12, 86], 'leaf', -40],
]
const LAND = TOPPINGS.map((_, i) => DROP + i * DROP_GAP + FALL)
const LAST = LAND[LAND.length - 1]

const piece = (kind: Topping[1], turn: number): ReadonlyArray<Shape> => {
  if (kind === 'pepperoni') return [{ d: ellipse(0, 0, 24), fill: 'main', depth: 0.4 }, { d: ellipse(-7, -5, 4), fill: 'ink', line: false }, { d: ellipse(8, 6, 3), fill: 'ink', line: false }]
  if (kind === 'olive') return [{ d: ring(0, 0, 15, 6), fill: 'deep', depth: 0.4 }]
  const a = (turn * Math.PI) / 180
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const turned = (x: number, y: number) => `${(x * c - y * s).toFixed(2)} ${(x * s + y * c).toFixed(2)}`
  return [
    { d: `M${turned(-22, 0)}Q${turned(0, -16)} ${turned(22, 0)}Q${turned(0, 16)} ${turned(-22, 0)}Z`, fill: 'ok', depth: 0.3 },
    { d: `M${turned(-14, 0)}L${turned(14, 0)}`, line: 3 },
  ]
}

// each topping falls straight down onto its spot, lying flat on the face as it comes
const topping = ([spot, kind, turn]: Topping, i: number): Layer => {
  const t = DROP + i * DROP_GAP
  return {
    parent: 'root',
    p: facePoint(...spot),
    tilt: FACE,
    ip: t,
    m: { p: [[t, [0, -HEIGHT], IN], [t + FALL, [0, 0]]] },
    s: popScale(t - 4, CLEAR + (TOPPINGS.length - 1 - i) * CLEAR_GAP),
    shapes: piece(kind, turn),
  }
}

const pizzaBuilder: Icon = {
  name: 'pizza-builder',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 290], s: [96, 96], m: LAND.map((t) => hit(t, [0, 3], 0.5)), shapes: [] },
    {
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: ellipse(0, 0, R), fill: 'gold', depth: 1.2 },
        { d: ellipse(0, 0, R - 24), fill: 'hot', depth: 0.2 },
      ],
    },
    ...TOPPINGS.map(topping),
    glow('root', [150, -150], 22, popIn(LAST + 2, CLEAR - 8)),
    glow('root', [-170, -100], 15, popIn(LAST + 8, CLEAR - 2)),
  ],
}

export default pizzaBuilder
