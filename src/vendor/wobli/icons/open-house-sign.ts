// Open House Sign
import { ellipse, line, pill, rect } from '../engine.ts'
import { SNAP, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, glow, house, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A house stands on its lawn. An arm sign pops up out of the grass beside it and its OPEN board, hung from the arm, swings
// and settles on the spring. Two visitors pop in at the sign and walk up to the house, the second a beat behind; the door
// swings open on the frame the first one arrives. After the hold the visitors pop away, the door shuts and the sign goes
// back into the grass.
const HOME: Vec = [-62, 0] // the house's foot
const W = 150 // the house's width; the shared house scales its door with it
const K = W / 60
const DOOR = { x: HOME[0] - 10 * K, y: -30 * K, w: 20 * K, h: 30 * K }

const FOOT: Vec = [150, 0] // the sign's post stands here
const ARM_Y = -176
const BOARD = { x: 152, y: -160, w: 74, h: 50 } // hung from the arm at two hooks
const HOOKS = [BOARD.x + 12, BOARD.x + BOARD.w - 12]
const SWING_AT: Vec = [BOARD.x + BOARD.w / 2, ARM_Y]

// the visitors: where each stands at the door, and how far back along the lawn they pop in
const VISITORS: ReadonlyArray<readonly [Vec, number, 'deep' | 'gold']> = [
  [[0, 0], 34, 'deep'],
  [[46, 0], 42, 'gold'],
]
const WALK: Vec = [120, 0]
const WALK_LEN = 40

const SIGN = 8 // the sign pops up
const SWING = SIGN + 6 // its board is let go
const ARRIVE = VISITORS[0][1] + 4 + WALK_LEN // the first visitor reaches the door: it swings open
const LEAVE = 130 // the visitors pop away
const SHUT = LEAVE + 10 // the door shuts
const SIGN_OUT = SHUT + 6 // the sign goes back into the grass

// the word OPEN in ink strokes, each letter w by h, from x y
const open = (x: number, y: number, w: number, h: number, gap: number): ReadonlyArray<string> => {
  const at = (i: number) => x + i * (w + gap)
  const [o, p, e, n] = [0, 1, 2, 3].map(at)
  return [
    ellipse(o + w / 2, y + h / 2, w / 2, h / 2),
    line([p, y + h], [p, y], [p + w, y], [p + w, y + h / 2], [p, y + h / 2]),
    line([e + w, y], [e, y], [e, y + h], [e + w, y + h]),
    line([e, y + h / 2], [e + w * 0.8, y + h / 2]),
    line([n, y + h], [n, y], [n + w, y + h], [n + w, y]),
  ]
}

// a visitor: shoulders and a head, popping in back along the lawn and walking up to the door
const visitor = ([spot, t, fill]: (typeof VISITORS)[number]): Layer => {
  const stand: Vec = [HOME[0] + 74 + spot[0], spot[1]]
  return {
    parent: 'face',
    a: stand,
    p: [[t + 4, [stand[0] + WALK[0], stand[1] + WALK[1]], SNAP], [t + 4 + WALK_LEN, stand]],
    s: popScale(t, LEAVE + (fill === 'gold' ? 4 : 0)),
    shapes: [
      { d: rect(stand[0] - 20, stand[1] - 40, 40, 40, 18), fill, depth: 0.6 },
      { d: ellipse(stand[0], stand[1] - 60, 16), fill: 'white', depth: 0.6 },
    ],
  }
}

const openHouseSign: Icon = {
  name: 'open-house-sign',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 330], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'face', shapes: [{ d: pill(-190, -10, 430, 26), fill: 'ok', depth: 0.5 }] },
    { parent: 'face', p: HOME, shapes: [...house(W, 1), ...[-1, 1].map((s): Shape => ({ d: rect(s * 50 - 13, -96, 26, 26, 5), fill: 'tint', depth: 0.3 }))] },
    // the doorway lit inside, and the door swinging open off it on the first arrival
    {
      parent: 'face',
      shapes: [
        { d: rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h, 4), fill: 'gold' },
        { d: outAndBack(rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h, 4), rect(DOOR.x, DOOR.y, 12, DOOR.h, 4), ARRIVE, 12, SHUT, 12), fill: 'deep', depth: 0.3 },
      ],
    },
    // the sign: post and arm pop up out of the grass, the board swings from the arm
    {
      id: 'sign',
      parent: 'face',
      a: FOOT,
      p: FOOT,
      s: popScale(SIGN, SIGN_OUT),
      shapes: [
        { d: rect(FOOT[0] - 7, ARM_Y, 14, -ARM_Y, 4), fill: 'white', depth: 0.6 },
        { d: rect(FOOT[0] - 7, ARM_Y - 4, BOARD.x + BOARD.w - FOOT[0] + 10, 12, 4), fill: 'white', depth: 0.6 },
      ],
    },
    {
      parent: 'sign',
      a: SWING_AT,
      p: SWING_AT,
      r: springTurn(0, SWING, 0.8, 22),
      shapes: [
        ...HOOKS.map((x): Shape => ({ d: line([x, ARM_Y + 8], [x, BOARD.y]), line: 4 })),
        { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 8), fill: 'hot', depth: 0.6 },
        ...open(BOARD.x + 10, BOARD.y + 16, 10, 18, 5).map((d): Shape => ({ d, line: 4 })),
      ],
    },
    ...VISITORS.map(visitor),
    glow('root', [-170, -190], 20, popIn(ARRIVE + 4, LEAVE - 12)),
    glow('root', [60, -240], 14, popIn(ARRIVE + 10, LEAVE - 6)),
  ],
}

export default openHouseSign
