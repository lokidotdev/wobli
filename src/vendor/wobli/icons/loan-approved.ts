// Loan Approved
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, check, facePoint, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A loan application lies filled in: the applicant, the amount and the details. A stamp comes down faster and faster on its
// lower corner and the form takes the hit; as the stamp lifts off a green approved mark is left there, and a sparkle lands.
// After the hold the mark pops away.
const FORM = { x: -150, y: -180, w: 300, h: 360 }
const MARK: Vec = [52, 116] // the approved mark's middle on the form
const FOOT = facePoint(...MARK)
const RAISED: Vec = [FOOT[0] + 70, FOOT[1] - 130]
const DOWN = 18
const STRIKE = DOWN + 16
const LIFT = STRIKE + 8
const LIFTED = LIFT + 20
const CLEAR = 140

const STAMP: Track<Vec> = [[DOWN, RAISED, IN], [STRIKE, FOOT, 0], [LIFT, FOOT, SOFT], [LIFTED, RAISED]]
const TIP: Track<number> = [[DOWN, 14, IN], [STRIKE, 0, 0], [LIFT, 0, SOFT], [LIFTED, 14]]

const form = (): ReadonlyArray<Shape> => {
  const L = FORM.x + 28
  return [
    { d: rect(FORM.x, FORM.y, FORM.w, FORM.h, 26), fill: 'white', depth: 1 },
    // the applicant
    { d: ellipse(L + 26, FORM.y + 56, 26), fill: 'main', depth: 0.4 },
    { d: line([L + 70, FORM.y + 46], [L + 200, FORM.y + 46]), line: 7, round: true },
    { d: line([L + 70, FORM.y + 70], [L + 150, FORM.y + 70]), line: 4, round: true },
    // the amount
    { d: rect(L, FORM.y + 110, FORM.w - 56, 56, 16), fill: 'tint', depth: 0.3 },
    { d: line([L + 22, FORM.y + 138], [L + 150, FORM.y + 138]), line: 9, round: true },
    // the details
    ...[0, 1, 2].map((i): Shape => ({ d: line([L, FORM.y + 200 + i * 30], [L + (i === 1 ? 170 : 220), FORM.y + 200 + i * 30]), line: 5, round: true })),
  ]
}

// the mark the stamp leaves: a green plate with a check, set at a slant
const MARK_SHAPES: ReadonlyArray<Shape> = [
  { d: rect(MARK[0] - 66, MARK[1] - 34, 132, 68, 18), fill: 'ok', depth: 0.4 },
  { d: check([MARK[0], MARK[1]], 30), line: 8 },
]

// the stamp, standing on its base at 0 0: base, neck and knob
const STAMP_SHAPES: ReadonlyArray<Shape> = [
  { d: rect(-60, -26, 120, 26, 8), fill: 'deep', depth: 0.8 },
  { d: rect(-15, -78, 30, 54, 8), fill: 'grey', depth: 0.6 },
  { d: ellipse(0, -100, 30), fill: 'ok', depth: 0.8 },
]

const loanApproved: Icon = {
  name: 'loan-approved',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [236, 270], s: [94, 94], shapes: [] },
    { id: 'doc', parent: 'root', m: hit(STRIKE, [1, 6], 0.6), shapes: [] },
    { id: 'face', parent: 'doc', tilt: FACE, shapes: form() },
    { parent: 'face', a: MARK, p: MARK, r: -8, s: popScale(STRIKE, CLEAR), shapes: MARK_SHAPES },
    { parent: 'root', p: STAMP, r: TIP, shapes: STAMP_SHAPES },
    glow('root', [-200, -150], 22, popIn(LIFTED - 6, CLEAR - 10)),
    glow('root', [190, 100], 15, popIn(LIFTED, CLEAR - 4)),
  ],
}

export default loanApproved
