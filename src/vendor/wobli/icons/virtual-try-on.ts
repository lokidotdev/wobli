// Virtual Try-On
import { arc, ellipse, line, pill, rect } from '../engine.ts'
import { IN, OUT, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A phone's camera shows a face inside its tracking corners. A pair of glasses drops in from above the phone, swings down
// over the screen and snaps onto the face's eyes; the phone buzzes on the snap and the face smiles. After a hold the glasses
// lift back off the way they came and the smile settles.
const FACE_MID: Vec = [0, -10]
const EYES_Y = FACE_MID[1] - 10
const GLASSES: Vec = [0, EYES_Y]
const ABOVE: Vec = [26, -230] // where the glasses wait, above the phone
const DROP = 10 // the glasses start down
const SNAP = DROP + 24 // they land on the eyes
const LIFT = 132 // they lift off
const BRACKETS: ReadonlyArray<Shape> = [-1, 1].flatMap((sx) =>
  [-1, 1].map((sy): Shape => ({ d: line([sx * 60, FACE_MID[1] + sy * 44], [sx * 60, FACE_MID[1] + sy * 70], [sx * 36, FACE_MID[1] + sy * 70]), line: 7, round: true })),
)
// the frames: two rounded lenses and a bridge
const LENS = { w: 38, h: 28 }
const FRAMES: ReadonlyArray<Shape> = [
  { d: line([GLASSES[0] - 6, GLASSES[1] - 4], [GLASSES[0] + 6, GLASSES[1] - 4]), line: 6 },
  ...[-1, 1].flatMap((s): ReadonlyArray<Shape> => [
    { d: rect(GLASSES[0] + s * 25 - LENS.w / 2 - 5, GLASSES[1] - LENS.h / 2 - 5, LENS.w + 10, LENS.h + 10, 12), fill: 'deep', depth: 0.5 },
    { d: rect(GLASSES[0] + s * 25 - LENS.w / 2, GLASSES[1] - LENS.h / 2, LENS.w, LENS.h, 8), fill: 'main' },
    { d: line([GLASSES[0] + s * 25 - 8, GLASSES[1] - 6], [GLASSES[0] + s * 25 + 2, GLASSES[1] - 10]), line: 4, round: true },
  ]),
]
const SMILE = (k: number) => `M${FACE_MID[0] - 16} ${FACE_MID[1] + 20}Q${FACE_MID[0]} ${FACE_MID[1] + 20 + k} ${FACE_MID[0] + 16} ${FACE_MID[1] + 20}`

const virtualTryOn: Icon = {
  name: 'virtual-try-on',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 276], s: [104, 104], shapes: [] },
    { id: 'phone', parent: 'root', m: buzz(SNAP, 2.5), shapes: [] },
    { id: 'face', parent: 'phone', tilt: FACE, shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }, { d: pill(-36, 116, 72, 8), fill: 'ink', line: false }] },
    {
      parent: 'face',
      shapes: [
        ...BRACKETS,
        { d: `M-50 ${FACE_MID[1] + 106}A50 40 0 0 1 50 ${FACE_MID[1] + 106}Z`, fill: 'main', depth: 0.2 },
        { d: ellipse(FACE_MID[0], FACE_MID[1], 38, 46), fill: 'white', depth: 0.3 },
        { d: arc(FACE_MID[0], FACE_MID[1] - 6, 40, 190, 350), line: 10, round: true },
        { d: ellipse(FACE_MID[0] - 25, EYES_Y, 4.5), fill: 'ink', line: false },
        { d: ellipse(FACE_MID[0] + 25, EYES_Y, 4.5), fill: 'ink', line: false },
        { d: [[SNAP + 2, SMILE(4), SOFT], [SNAP + 12, SMILE(14), 0], [LIFT, SMILE(14), IN], [LIFT + 12, SMILE(4)]], line: 5, round: true },
      ],
    },
    // the glasses: drop from above, swing level as they land, lift back off after the hold
    {
      parent: 'face',
      a: GLASSES,
      p: [[DROP, [GLASSES[0] + ABOVE[0], GLASSES[1] + ABOVE[1]], IN, [[0, 0], [30, -40]]], [SNAP, GLASSES, 0], [LIFT, GLASSES, OUT], [LIFT + 24, [GLASSES[0] + ABOVE[0], GLASSES[1] + ABOVE[1]]]],
      r: [[DROP, -20, IN], [SNAP, 0, 0], [LIFT, 0, OUT], [LIFT + 24, -20]],
      s: popScale(DROP - 8, LIFT + 10),
      m: { s: outAndBack<Vec>([100, 100], [112, 112], SNAP, 4, SNAP + 4, 8) },
      shapes: FRAMES,
    },
    glow('root', [-140, -150], 20, popIn(SNAP + 6, LIFT - 16)),
    glow('root', [150, -60], 14, popIn(SNAP + 12, LIFT - 10)),
  ],
}

export default virtualTryOn
