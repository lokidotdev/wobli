// Passkey Sign-In
import { ellipse, line, pill, rect } from '../engine.ts'
import { IN, POP, SNAP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, checkBadge, facePoint, glow, outAndBack, outIn, phoneBody, popIn, shackle, wave } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A locked phone waits. A gold key pops up beside it and glides in, tip first, to the keyhole on the screen, then shrinks
// into it. On that beat the shackle springs open, the phone buzzes, and the passcode dots turn into a check. After a hold the
// check goes, the dots come back, the shackle drops shut, and the key is ready to glide in again.
const LOCK: Vec = [0, -34] // the padlock body's centre on the screen
const HOLE: Vec = [LOCK[0], LOCK[1] + 2] // the keyhole: where the key's tip lands
const FROM: Vec = [-118, 104] // the key's tip at rest, off the phone's lower left
const DOTS_Y = 76
const KEY_IN = 4 // the key pops up
const GLIDE = 12 // the key starts in
const ARRIVE = GLIDE + 30 // the tip reaches the keyhole
const UNLOCK = ARRIVE + 12 // the key is in: the shackle springs
const RELOCK = 140 // the check leaves, the shackle drops

// a key drawn with its tip at 0 0, pointing right: round bow with a hole, shaft and two teeth
const KEY: ReadonlyArray<Shape> = [
  { d: rect(-40, 4, 12, 18, 3), fill: 'gold', depth: 0.4 },
  { d: rect(-22, 4, 12, 24, 3), fill: 'gold', depth: 0.4 },
  { d: pill(-96, -9, 96, 18), fill: 'gold', depth: 0.5 },
  { d: ellipse(-112, 0, 30), fill: 'gold', depth: 0.6 },
  { d: ellipse(-120, 0, 10), fill: 'white', line: 4 },
]

const passkeySignIn: Icon = {
  name: 'passkey-sign-in',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [278, 250], s: [104, 104], shapes: [] },
    { id: 'phone', parent: 'root', m: buzz(UNLOCK, 2.5), shapes: [] },
    { id: 'face', parent: 'phone', tilt: FACE, shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }, { d: pill(-36, 116, 72, 8), fill: 'ink', line: false }] },
    // the shackle: behind the body, rising and swinging off its left leg
    {
      parent: 'face',
      a: [LOCK[0] - 24, LOCK[1] - 26],
      p: [LOCK[0] - 24, LOCK[1] - 26],
      m: { p: outAndBack<Vec>([0, 0], [0, -16], UNLOCK, 14, RELOCK + 4, 18), r: outAndBack(0, -32, UNLOCK + 4, 16, RELOCK, 18) },
      shapes: [{ d: shackle(60, 12, LOCK[1] - 22, 22), fill: 'grey', depth: 0.4 }],
    },
    {
      parent: 'face',
      shapes: [
        { d: rect(LOCK[0] - 44, LOCK[1] - 30, 88, 68, 14), fill: 'white', depth: 0.5 },
        { d: ellipse(HOLE[0], HOLE[1], 9), fill: 'ink', line: false },
        { d: line([HOLE[0], HOLE[1]], [HOLE[0], HOLE[1] + 18]), line: 7, round: true },
      ],
    },
    // the passcode dots: turn into the check on the unlock
    {
      parent: 'face',
      a: [0, DOTS_Y],
      p: [0, DOTS_Y],
      m: outIn(UNLOCK - 2, RELOCK + 6),
      shapes: [-1, 0, 1].map((i): Shape => ({ d: ellipse(i * 30, DOTS_Y, 9), fill: 'ink', line: false })),
    },
    { parent: 'face', a: [0, DOTS_Y], p: [0, DOTS_Y], m: popIn(UNLOCK + 4, RELOCK), shapes: checkBadge([0, DOTS_Y], 34, 0.5) },
    // the key: pops up off the phone, glides tip first to the keyhole, shrinks into it
    {
      parent: 'face',
      p: [[GLIDE, FROM, SNAP], [ARRIVE, HOLE, 0], [172, HOLE, 0], [173, FROM]],
      r: [[GLIDE, -24, SNAP], [ARRIVE, 0, 0], [172, 0, 0], [173, -24]],
      s: [[KEY_IN, [0, 0], POP], [KEY_IN + 10, [110, 110], POP], [KEY_IN + 24, [100, 100], 0], [ARRIVE + 2, [100, 100], IN], [UNLOCK - 2, [0, 0]]],
      shapes: KEY,
    },
    wave('phone', facePoint(HOLE[0], HOLE[1]), 96, UNLOCK),
    glow('root', [140, -150], 22, popIn(UNLOCK + 8, RELOCK - 12)),
    glow('root', [-150, -110], 15, popIn(UNLOCK + 14, RELOCK - 6)),
  ],
}

export default passkeySignIn
