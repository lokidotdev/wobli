// Health Card
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A digital health card lies on the table: a coloured header with a cross, a photo and the holder's details. It lifts and
// flips over, turning edge on halfway, and lands showing its back: a scan code and a check that pops on as it lands. After
// the hold it lifts and flips back the same way to its front.
const CARD = { x: -164, y: -104, w: 328, h: 208 }
const CROSS: Vec = [120, -66]
const CODE = { x: -132, y: -72, size: 136 }
const CHECK: Vec = [84, 6]

const FLIP = 14 // the card lifts and starts to turn
const HALF = 12 // frames to edge on
const LANDED = FLIP + HALF * 2
const BACK = 136 // it flips back
const BACK_LANDED = BACK + HALF * 2

// lifted on the way up, dropped on the way down: each flip rises on SOFT and falls on IN
const lift = (t: number): Track<Vec> => [[t - 2, [0, 0], SOFT], [t + HALF, [0, -30], IN], [t + HALF * 2, [0, 0], 0]]

// the front narrows to edge on and comes back after the second flip; the back opens out between the two
const FRONT_S: Track<Vec> = [[FLIP, [100, 100], IN], [FLIP + HALF, [0, 100], 0], [BACK + HALF, [0, 100], SOFT], [BACK_LANDED, [100, 100]]]
const BACK_S: Track<Vec> = [[FLIP + HALF, [0, 100], SOFT], [LANDED, [100, 100], 0], [BACK, [100, 100], IN], [BACK + HALF, [0, 100]]]

// a scan code: three corner squares and a scatter of cells
const FINDERS: ReadonlyArray<Vec> = [[0, 0], [4, 0], [0, 4]]
const CELLS: ReadonlyArray<Vec> = [[3, 0], [5, 1], [4, 3], [0, 4], [2, 4], [6, 4], [3, 5], [5, 6], [4, 6], [6, 6]]
const cell = CODE.size / 7

const healthCard: Icon = {
  name: 'health-card',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], m: [{ p: lift(FLIP) }, { p: lift(BACK) }], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the front
    {
      parent: 'face',
      s: FRONT_S,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 24), fill: 'white', depth: 1 },
        { d: poly([[CARD.x, CARD.y], [CARD.x + CARD.w, CARD.y], [CARD.x + CARD.w, CARD.y + 76], [CARD.x, CARD.y + 76]], [24, 24, 0, 0]), fill: 'main', line: false },
        { d: line([CARD.x, CARD.y + 76], [CARD.x + CARD.w, CARD.y + 76]) },
        { d: pill(CARD.x + 26, CARD.y + 26, 120, 20), fill: 'white', line: 4 },
        { d: rect(CROSS[0] - 8, CROSS[1] - 24, 16, 48, 3), fill: 'white', line: 4 },
        { d: rect(CROSS[0] - 24, CROSS[1] - 8, 48, 16, 3), fill: 'white', line: 4 },
        { d: rect(CARD.x + 26, CARD.y + 98, 78, 84, 14), fill: 'tint', depth: 0.3 },
        { d: ellipse(CARD.x + 65, CARD.y + 128, 16), fill: 'white', line: 4 },
        { d: pill(CARD.x + 42, CARD.y + 150, 46, 30), fill: 'white', line: 4 },
        { d: line([CARD.x + 128, CARD.y + 116], [CARD.x + 290, CARD.y + 116]), round: true },
        { d: line([CARD.x + 128, CARD.y + 144], [CARD.x + 250, CARD.y + 144]), round: true },
        { d: line([CARD.x + 128, CARD.y + 172], [CARD.x + 214, CARD.y + 172]), round: true },
      ],
    },
    // the back: a scan code and the check that pops on as it lands
    {
      id: 'back',
      parent: 'face',
      s: BACK_S,
      ip: FLIP + HALF,
      op: BACK + HALF + 1,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 24), fill: 'white', depth: 1 },
        { d: rect(CODE.x - 12, CODE.y - 12, CODE.size + 24, CODE.size + 24, 14), fill: 'tint', depth: 0.2 },
        ...FINDERS.flatMap(([cx, cy]): ReadonlyArray<Shape> => [
          { d: rect(CODE.x + cx * cell, CODE.y + cy * cell, cell * 3, cell * 3, 6), fill: 'deep', line: 3 },
          { d: rect(CODE.x + (cx + 1) * cell, CODE.y + (cy + 1) * cell, cell, cell, 3), fill: 'white', line: 3 },
        ]),
        ...CELLS.map(([cx, cy]) => ({ d: rect(CODE.x + cx * cell + 2, CODE.y + cy * cell + 2, cell - 4, cell - 4, 3), fill: 'ink' as const, line: false as const })),
        { d: line([CHECK[0] - 40, CARD.y + 168], [CHECK[0] + 50, CARD.y + 168]), round: true },
      ],
    },
    { parent: 'back', a: CHECK, p: CHECK, s: popScale(LANDED, BACK - 8), shapes: checkBadge(CHECK, 36, 0.6) },
    glow('root', [180, -150], 24, popIn(LANDED + 2, BACK - 10)),
    glow('root', [-190, 100], 15, popIn(LANDED + 8, BACK - 6)),
  ],
}

export default healthCard
