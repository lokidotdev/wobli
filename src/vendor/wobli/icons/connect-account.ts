// Connect Account
import { ellipse, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// Two app tiles sit apart, each holding out one link of a chain. They slide toward each other until the links hook together;
// both tiles take the click, a ripple leaves the joint and a check lands over it. After a hold the check goes and the tiles
// slide apart again, unhooking the chain.
const TILE = 112
const APART = 40 // how far each tile sits out from its linked spot
const LEFT: Vec = [-104, 0]
const RIGHT: Vec = [104, 0]
const JOIN: Vec = [0, 0]
const SLIDE = 14 // the tiles start in
const SLIDE_LEN = 22
const CLICK = SLIDE + SLIDE_LEN
const CLEAR = 130 // the check goes
const PART = CLEAR + 8 // the tiles slide apart

// one chain link: a rounded ring, its hole cut as a white inset, leaning at r degrees
const link = (c: Vec, fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: pill(c[0] - 38, c[1] - 18, 76, 36), fill, depth: 0.4 },
  { d: pill(c[0] - 24, c[1] - 6, 48, 12), fill: 'white', depth: 0.1 },
]

const side = (home: Vec, dir: -1 | 1, fill: Shape['fill'], glyph: ReadonlyArray<Shape>): ReadonlyArray<Layer> => {
  const id = dir < 0 ? 'left' : 'right'
  const linkAt: Vec = [home[0] - dir * 76, home[1]]
  return [
    { id, parent: 'face', m: [{ p: [[SLIDE, [dir * APART, 0], SOFT], [CLICK, [0, 0], 0], [PART, [0, 0], IN], [PART + SLIDE_LEN, [dir * APART, 0]]] }, hit(CLICK, [-dir * 4, 2], 0.6)], shapes: [] },
    { parent: id, a: linkAt, p: linkAt, r: dir * -28, shapes: link(linkAt, dir < 0 ? 'grey' : 'gold') },
    { parent: id, shapes: [{ d: rect(home[0] - TILE / 2, home[1] - TILE / 2, TILE, TILE, 30), fill, depth: 0.9 }, ...glyph] },
  ]
}

const connectAccount: Icon = {
  name: 'connect-account',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [98, 98], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    ...side(LEFT, -1, 'main', [{ d: ellipse(LEFT[0], LEFT[1], 30), fill: 'white', depth: 0.3 }, { d: ellipse(LEFT[0], LEFT[1], 12), fill: 'main', line: 4 }]),
    ...side(RIGHT, 1, 'ok', [{ d: rect(RIGHT[0] - 26, RIGHT[1] - 26, 52, 52, 12), fill: 'white', depth: 0.3 }, { d: rect(RIGHT[0] - 10, RIGHT[1] - 10, 20, 20, 4), fill: 'ok', line: 4 }]),
    wave('face', JOIN, 46, CLICK),
    { parent: 'face', a: [JOIN[0], JOIN[1] - 64], p: [JOIN[0], JOIN[1] - 64], s: popScale(CLICK + 4, CLEAR), shapes: checkBadge([JOIN[0], JOIN[1] - 64], 28, 0.5) },
    glow('root', [-150, -150], 20, popIn(CLICK + 8, CLEAR - 16)),
    glow('root', [170, 110], 14, popIn(CLICK + 14, CLEAR - 10)),
  ],
}

export default connectAccount
