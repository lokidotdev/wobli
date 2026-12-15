// Proof of Delivery
import { line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, checkBadge, facePoint, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// A delivered parcel sits beside the courier's phone. A signature scribbles itself across the pad on the phone's screen,
// the confirm button sinks under a tap, and a check pops onto the parcel with a sparkle. After the hold the check goes, the
// signature wipes off the way it was written and the pad is clear for the next drop.
const PHONE: Vec = [70, 10] // the phone's centre, on the face
const BOX: Vec = [-150, 20] // the parcel's centre, on the face
const PAD = { x: -58, y: -90, w: 116, h: 120 }
const BTN: Vec = [0, 86]

const SIGN = 10 // the signature starts
const SIGN_LEN = 40
const TAP = SIGN + SIGN_LEN + 8 // the confirm button sinks
const DONE = TAP + 8 // the check pops on the parcel
const WIPE = 136 // the signature wipes off, the check goes
const WIPE_LEN = 18

// a looping signature, written left to right in one stroke
const SIGNATURE =
  'M-44 -10C-40 -50 -20 -54 -24 -20C-28 10 -40 14 -34 -6C-26 -30 -8 -26 -10 -6C-12 10 2 6 6 -12C10 -28 20 -26 18 -10C16 6 28 6 34 -14C38 -26 44 -24 46 -14'

const proofOfDelivery: Icon = {
  name: 'proof-of-delivery',
  frames: 180,
  still: DONE + 26,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 264], s: [100, 100], shapes: [] },
    // the parcel: an upright box with tape down its front
    {
      id: 'box',
      parent: 'root',
      tilt: FACE,
      p: facePoint(...BOX),
      shapes: [
        { d: rect(-80, -70, 160, 140, 10), fill: 'gold', depth: 1 },
        { d: rect(-16, -70, 32, 140, 0), fill: 'white', line: 4 },
        { d: rect(-62, 30, 40, 24, 4), fill: 'white', line: 4 },
      ],
    },
    { parent: 'box', a: [52, -54], p: [52, -54], s: popScale(DONE, WIPE), shapes: checkBadge([52, -54], 30, 0.6) },
    // the phone, its signature pad and confirm button
    { id: 'phone', parent: 'root', tilt: FACE, p: facePoint(...PHONE), s: [84, 84], shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }] },
    {
      parent: 'phone',
      shapes: [
        { d: rect(PAD.x, PAD.y, PAD.w, PAD.h, 14), fill: 'white', depth: 0.2 },
        { d: line([PAD.x + 14, PAD.y + PAD.h - 22], [PAD.x + PAD.w - 14, PAD.y + PAD.h - 22]), line: 3 },
        { d: pill(PAD.x, -120, 70, 14), fill: 'deep', line: 3 },
      ],
    },
    { parent: 'phone', p: [0, PAD.y + 70], shapes: [{ d: SIGNATURE, line: 5, round: true, trim: outAndBack(0, 1, SIGN, SIGN_LEN, WIPE, WIPE_LEN) }] },
    {
      parent: 'phone',
      a: BTN,
      p: BTN,
      s: outAndBack<Vec>([100, 100], [86, 86], TAP, 5, TAP + 6, 5),
      shapes: [{ d: pill(-56, BTN[1] - 22, 112, 44), fill: 'ok', depth: 0.5 }, { d: line([-20, BTN[1]], [20, BTN[1]]), line: 5, round: true }],
    },
    glow('root', [-200, -150], 22, popIn(DONE + 4, WIPE - 10)),
    glow('root', [190, -170], 15, popIn(DONE + 10, WIPE - 6)),
  ],
}

export default proofOfDelivery
