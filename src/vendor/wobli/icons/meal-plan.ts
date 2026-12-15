// Meal Plan
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A week planner with four empty day slots. Meal cards drop in from above one day after another, each falling on an ease in into
// its slot, and the planner takes every landing. A sparkle answers the last. After the hold the cards pop away, last in first
// out, and the empty week loops.
const DAYS = 4
const SLOT = { w: 62, h: 150, gap: 72, top: -66 }
const SLOT_X = (d: number) => -142 + d * SLOT.gap
const DROP = 12 // the first card lets go
const DROP_GAP = 12
const FALL = 18
const HEIGHT = 190 // how far above its slot each card starts
const LAND = Array.from({ length: DAYS }, (_, d) => DROP + d * DROP_GAP + FALL)
const LAST = LAND[DAYS - 1]
const CLEAR = 132
const CLEAR_GAP = 4
const MEALS: ReadonlyArray<Shape['fill']> = ['main', 'ok', 'gold', 'hot']

// a meal card filling a day slot: a plate with the meal on it, a name line and a time pill
const meal = (d: number): ReadonlyArray<Shape> => {
  const x = SLOT_X(d) + 4
  const [w, h, y] = [SLOT.w - 8, SLOT.h - 8, SLOT.top + 4]
  const cx = x + w / 2
  return [
    { d: rect(x, y, w, h, 14), fill: 'white', depth: 0.6 },
    { d: ellipse(cx, y + 40, 24), fill: 'paper', depth: 0.3 },
    { d: ellipse(cx, y + 40, 14), fill: MEALS[d], depth: 0.2 },
    { d: line([x + 10, y + 82], [x + w - 10, y + 82]), line: 4 },
    { d: line([x + 10, y + 100], [x + w - 20, y + 100]), line: 4 },
    { d: pill(x + 10, y + h - 30, w - 20, 18), fill: 'grey', depth: 0.2 },
  ]
}

const card = (d: number): Layer => {
  const t = DROP + d * DROP_GAP
  const mid: Vec = [SLOT_X(d) + SLOT.w / 2, SLOT.top + SLOT.h / 2]
  return {
    parent: 'planner',
    a: mid,
    p: mid,
    ip: t,
    m: { p: [[t, [0, -HEIGHT], IN], [t + FALL, [0, 0]]] },
    s: popScale(t - 4, CLEAR + (DAYS - 1 - d) * CLEAR_GAP),
    shapes: meal(d),
  }
}

const mealPlan: Icon = {
  name: 'meal-plan',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 272], s: [96, 96], shapes: [] },
    {
      id: 'planner',
      parent: 'root',
      tilt: FACE,
      m: LAND.map((t) => hit(t, [0, 5], 0.5)),
      shapes: [
        { d: rect(-162, -132, 324, 266, 26), fill: 'white', depth: 1 },
        { d: poly([[-162, -132], [162, -132], [162, -84], [-162, -84]], [26, 26, 0, 0]), fill: 'ok' },
        ...Array.from({ length: DAYS }, (_, d): Shape => ({ d: pill(SLOT_X(d) + 15, -114, 32, 14), fill: 'white' })),
        ...Array.from({ length: DAYS }, (_, d): Shape => ({ d: rect(SLOT_X(d), SLOT.top, SLOT.w, SLOT.h, 16), fill: 'paper', depth: 0.2 })),
      ],
    },
    ...Array.from({ length: DAYS }, (_, d) => card(d)),
    glow('root', [180, -170], 22, popIn(LAST + 2, CLEAR - 8)),
    glow('root', [-200, -110], 15, popIn(LAST + 8, CLEAR - 2)),
  ],
}

export default mealPlan
