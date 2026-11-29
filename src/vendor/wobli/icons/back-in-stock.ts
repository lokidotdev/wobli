// Back in Stock
import { line, rect } from '../engine.ts'
import { IN, SOFT, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, PRICE_TAG, check, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A shop shelf with one empty slot among its boxes. A fresh box drops in from above, the shelf takes the landing, and a green
// tag swings out on its string from the plank below the slot. After a hold the tag shrinks away and the box lifts back out of
// its slot and shrinks, so the slot waits empty again.
const BOARD = { x: -176, y: -168, w: 352, h: 330 }
const PLANKS = [-14, 128] // each plank's top edge
const BOX_W = 84
const BOX_H = 92
const SLOT_X = 0 // the empty slot's centre
const FALL_FROM = -130 // how far above its slot the box starts
const DROP = 10 // the box starts to fall
const LAND = DROP + 18
const TAG = LAND + 6 // the tag swings out
const CLEAR = 128 // the tag goes
const LIFT = CLEAR + 8 // the box lifts out
const HOLE: Vec = [SLOT_X, PLANKS[0] + 20] // where the tag's string hangs from

const box = (cx: number, plank: number, fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: rect(cx - BOX_W / 2, plank - BOX_H, BOX_W, BOX_H, 10), fill, depth: 0.6 },
  { d: rect(cx - 12, plank - BOX_H, 24, 34, 3), fill: 'white', depth: 0.1 },
]

const shelf: ReadonlyArray<Shape> = [
  { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 26), fill: 'white', depth: 1 },
  { d: rect(SLOT_X - BOX_W / 2 - 6, PLANKS[0] - BOX_H - 6, BOX_W + 12, BOX_H + 6, 12), fill: 'grey', line: 4 },
  ...box(-112, PLANKS[0], 'main'),
  ...box(112, PLANKS[0], 'tint'),
  ...box(-112, PLANKS[1], 'tint'),
  ...box(0, PLANKS[1], 'main'),
  ...box(112, PLANKS[1], 'gold'),
  ...PLANKS.map((y): Shape => ({ d: rect(BOARD.x + 14, y, BOARD.w - 28, 18, 6), fill: 'deep', depth: 0.5 })),
]

const TAG_K = 0.36 // the tag's scale; its outline kept at the house weight
const tag: ReadonlyArray<Layer> = [
  { id: 'tag', parent: 'face', a: HOLE, p: HOLE, s: popScale(TAG, CLEAR), r: springTurn(0, TAG, 1, -30), shapes: [{ d: line(HOLE, [HOLE[0], HOLE[1] + 16]), line: 4 }] },
  {
    parent: 'tag',
    a: [0, 34],
    p: [HOLE[0], HOLE[1] + 14],
    s: [TAG_K * 100, TAG_K * 100],
    shapes: [
      { d: PRICE_TAG, fill: 'ok', depth: 0.5, line: LINE / TAG_K },
      { d: check([0, 196], 90), line: 8 / TAG_K, round: true },
    ],
  },
]

const backInStock: Icon = {
  name: 'back-in-stock',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, m: hit(LAND, [0, 6], 0.6), shapes: shelf },
    // the fresh box: falls into the slot, lifts back out and shrinks after the hold
    {
      parent: 'face',
      a: [SLOT_X, PLANKS[0] - BOX_H / 2],
      p: [[DROP, [SLOT_X, PLANKS[0] - BOX_H / 2 + FALL_FROM], IN], [LAND, [SLOT_X, PLANKS[0] - BOX_H / 2], 0], [LIFT, [SLOT_X, PLANKS[0] - BOX_H / 2], SOFT], [LIFT + 22, [SLOT_X, PLANKS[0] - BOX_H / 2 + FALL_FROM]]],
      s: popScale(DROP - 8, LIFT + 6),
      shapes: box(SLOT_X, PLANKS[0], 'gold'),
    },
    ...tag,
    glow('root', [-150, -200], 20, popIn(TAG + 6, CLEAR - 16)),
    glow('root', [190, -110], 14, popIn(TAG + 12, CLEAR - 10)),
  ],
}

export default backInStock
