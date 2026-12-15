// Eco Score
import { ellipse, line, poly, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A product card with a leaf badge in its corner and a five step eco rating under it. Green rises up inside the leaf from its
// tip to its top while the rating steps light up green one by one; the leaf gives a pop when it is full, with a sparkle.
// After the hold the green drains back out and the steps go grey again.
const LEAF_C: Vec = [96, -70] // the leaf badge's middle on the card
const FILL = 12 // the green starts rising
const FILL_LEN = 40
const FULL = FILL + FILL_LEN
const DRAIN = 128
const DRAIN_LEN = 24
const STEPS = 5
const STEP_AT = (i: number) => FILL + 4 + i * 8

const LEAF = (([x, y]: Vec) =>
  poly([[x - 44, y + 52], [x - 46, y - 6], [x - 16, y - 46], [x + 30, y - 60], [x + 50, y - 50], [x + 40, y], [x + 4, y + 44]], [6, 40, 20, 10, 6, 30, 30]))(LEAF_C)
const RISE: Track<Vec> = [[FILL, [0, 130], EASY], [FULL, [0, 0], 0], [DRAIN, [0, 0], IN], [DRAIN + DRAIN_LEN, [0, 130]]]

const step = (i: number): Layer => {
  const c: Vec = [-150 + i * 46 + 18, 116]
  return {
    parent: 'card',
    a: c,
    p: c,
    m: popIn(STEP_AT(i), DRAIN + (STEPS - 1 - i) * 3),
    shapes: [{ d: rect(c[0] - 18, c[1] - 12, 36, 24, 8), fill: 'ok', depth: 0.3 }],
  }
}

const ecoScore: Icon = {
  name: 'eco-score',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -170, 352, 330, 28), fill: 'white', depth: 1 },
        // the product: a bottle on a tinted panel
        { d: rect(-150, -144, 150, 170, 18), fill: 'tint', depth: 0.2 },
        { d: rect(-92, -126, 34, 26, 6), fill: 'grey', depth: 0.2 },
        { d: rect(-108, -102, 66, 110, 20), fill: 'main', depth: 0.5 },
        { d: rect(-100, -60, 50, 32, 6), fill: 'white' },
        { d: line([-150, 56], [40, 56]), line: 7, round: true },
        { d: line([-150, 80], [-30, 80]), line: 4, round: true },
        ...Array.from({ length: STEPS }, (_, i): Shape => ({ d: rect(-150 + i * 46, 104, 36, 24, 8), fill: 'paper', depth: 0.3 })),
      ],
    },
    { id: 'leaf', parent: 'card', a: LEAF_C, p: LEAF_C, s: [[FULL, [100, 100], EASY], [FULL + 6, [114, 114], EASY], [FULL + 14, [100, 100]]], shapes: [{ d: LEAF, fill: 'paper', depth: 0.6 }] },
    { parent: 'leaf', clip: 'leaf', p: RISE, shapes: [{ d: rect(LEAF_C[0] - 70, LEAF_C[1] - 70, 140, 140), fill: 'ok', line: false }] },
    { parent: 'leaf', shapes: [{ d: line([LEAF_C[0] - 40, LEAF_C[1] + 44], [LEAF_C[0] + 26, LEAF_C[1] - 30]), line: 5, round: true }, { d: ellipse(LEAF_C[0] - 42, LEAF_C[1] + 48, 5), fill: 'ink', line: false }] },
    ...Array.from({ length: STEPS }, (_, i) => step(i)),
    glow('root', [210, -200], 22, popIn(FULL + 4, DRAIN - 8)),
    glow('root', [-210, -60], 15, popIn(FULL + 10, DRAIN - 2)),
  ],
}

export default ecoScore
