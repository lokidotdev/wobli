// Captcha Check
import { arc, ellipse, line, rect } from '../engine.ts'
import { EASY } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, check, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A verification card: an empty checkbox, a label, and a robot silhouette in the corner. The pointer taps the box, which
// sinks; a ring spins inside it once, then the box fills green and a check draws itself in. On that beat the robot shrinks
// away. After a hold the check undraws, the box empties, the robot comes back and the pointer leaves.
const CARD = { x: -170, y: -84, w: 340, h: 168 }
const BOX: Vec = [-104, 0]
const BOX_R = 34 // half the box's side
const ROBOT: Vec = [116, -4]
const ARRIVE = 22 // the pointer lands, the box sinks
const SPIN = ARRIVE + 4 // the ring turns once
const SPIN_LEN = 36
const PASS = SPIN + SPIN_LEN // the box fills, the check draws
const UNDO = 136 // the check undraws
const LEAVE = 140 // the pointer leaves

// a robot's head and shoulders: rounded head, two eyes, an antenna, a body below
const robot = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: line([x, y - 40], [x, y - 54]), line: 5 },
  { d: ellipse(x, y - 58, 7), fill: 'grey', depth: 0.4 },
  { d: rect(x - 44, y + 26, 88, 36, 16), fill: 'grey', depth: 0.6 },
  { d: rect(x - 34, y - 40, 68, 58, 16), fill: 'grey', depth: 0.8 },
  { d: ellipse(x - 13, y - 12, 7), fill: 'white', line: 4 },
  { d: ellipse(x + 13, y - 12, 7), fill: 'white', line: 4 },
]

const captchaCheck: Icon = {
  name: 'captcha-check',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 250], s: [112, 112], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: line([BOX[0] + 58, -12], [BOX[0] + 160, -12]), line: 7, round: true },
        { d: line([BOX[0] + 58, 16], [BOX[0] + 124, 16]) },
      ],
    },
    // the robot: shrinks away on the pass, comes back after the hold
    { parent: 'face', a: [ROBOT[0], ROBOT[1] + 60], p: [ROBOT[0], ROBOT[1] + 60], s: outAndBack<Vec>([100, 100], [0, 0], PASS + 2, 18, UNDO + 6, 22), shapes: robot(ROBOT) },
    // the box: sinks under the tap; its spinner, its green fill and its check ride with it
    { id: 'box', parent: 'face', m: { p: outAndBack<Vec>([0, 0], [0, 6], ARRIVE - 2, 6, ARRIVE + 6, 10) }, shapes: [{ d: rect(BOX[0] - BOX_R, BOX[1] - BOX_R, BOX_R * 2, BOX_R * 2, 10), fill: 'paper', depth: 0.5 }] },
    {
      parent: 'box',
      a: BOX,
      p: BOX,
      s: popScale(SPIN - 6, PASS - 6),
      m: { r: [[SPIN, 0, EASY], [SPIN + SPIN_LEN, 360]] },
      shapes: [{ d: arc(BOX[0], BOX[1], 18, -90, 150), line: 6, round: true }],
    },
    { parent: 'box', a: BOX, p: BOX, s: popScale(PASS - 4, UNDO + 6), shapes: [{ d: rect(BOX[0] - BOX_R + 4, BOX[1] - BOX_R + 4, BOX_R * 2 - 8, BOX_R * 2 - 8, 8), fill: 'ok', depth: 0.3 }] },
    { parent: 'box', shapes: [{ d: check(BOX, 40), line: 8, round: true, trim: outAndBack(0, 1, PASS + 2, 14, UNDO, 12) }] },
    {
      parent: 'root',
      m: { p: outAndBack<Vec>([100, 110], facePoint(BOX[0] + 26, BOX[1] + 30), 0, ARRIVE, LEAVE, 22), s: popScale(0, LEAVE + 12) },
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [-150, -116], 20, popIn(PASS + 6, UNDO - 16)),
    glow('root', [150, -140], 15, popIn(PASS + 12, UNDO - 10)),
  ],
}

export default captchaCheck
