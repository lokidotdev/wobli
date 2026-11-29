// Friend Request
import { ellipse, line } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, outAndBack, outIn, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// Two people stand apart with an add button between them. The button sinks under the tap, its plus turns a quarter and
// shrinks away, and a green check grows in its place; the two lean in toward each other on the same beat, with a ripple. After
// a hold the check goes, the plus comes back and they step apart.
const LEFT: Vec = [-120, 0]
const RIGHT: Vec = [120, 0]
const MID: Vec = [0, 10]
const BTN_R = 38
const TAP = 16 // the button sinks
const SWAP = TAP + 8 // the plus turns into the check
const LEAN = 28 // how far each leans in
const CLEAR = 130
const APART = CLEAR + 6

const person = ([x, y]: Vec, r: number, fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, r), fill, depth: 1 },
  { d: ellipse(x, y - r * 0.24, r * 0.3), fill: 'white', depth: 0.3 },
  { d: `M${x - r * 0.56} ${y + r * 0.62}A${r * 0.56} ${r * 0.46} 0 0 1 ${x + r * 0.56} ${y + r * 0.62}Z`, fill: 'white', depth: 0.3 },
]

const side = (c: Vec, dir: -1 | 1, fill: Shape['fill']): Layer => ({
  parent: 'face',
  a: c,
  p: c,
  m: { p: outAndBack<Vec>([0, 0], [-dir * LEAN, 0], SWAP, 16, APART, 18), r: outAndBack(0, -dir * 6, SWAP, 16, APART, 18) },
  shapes: person(c, 66, fill),
})

const friendRequest: Icon = {
  name: 'friend-request',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    side(LEFT, -1, 'main'),
    side(RIGHT, 1, 'hot'),
    wave('face', MID, 56, SWAP + 4),
    // the add button: sinks under the tap; its plus turns and goes, the check grows in its place
    { id: 'btn', parent: 'face', a: MID, p: MID, m: { s: outAndBack<Vec>([100, 100], [88, 88], TAP - 2, 6, TAP + 6, 10) }, shapes: [] },
    {
      parent: 'btn',
      a: MID,
      p: MID,
      m: [outIn(SWAP, CLEAR + 4), { r: [[SWAP, 0, IN], [SWAP + 12, 90, 0], [CLEAR + 4, 90, SOFT], [CLEAR + 16, 0]] }],
      shapes: [
        { d: ellipse(MID[0], MID[1], BTN_R), fill: 'gold', depth: 0.6 },
        { d: line([MID[0] - 16, MID[1]], [MID[0] + 16, MID[1]]), line: 8, round: true },
        { d: line([MID[0], MID[1] - 16], [MID[0], MID[1] + 16]), line: 8, round: true },
      ],
    },
    { parent: 'btn', a: MID, p: MID, s: popScale(SWAP + 6, CLEAR), shapes: checkBadge(MID, BTN_R, 0.6) },
    glow('root', [-160, -150], 20, popIn(SWAP + 12, CLEAR - 16)),
    glow('root', [170, 120], 14, popIn(SWAP + 18, CLEAR - 10)),
  ],
}

export default friendRequest
