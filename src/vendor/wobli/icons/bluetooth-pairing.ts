// Bluetooth Pairing
import { arc, ellipse, line, pill } from '../engine.ts'
import { IN, POP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, checkBadge, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A phone searches: signal arcs leave its Bluetooth mark one after another and travel to a pair of earbuds. On the third the
// link draws between them, the earbuds hop, and a check lands on the link. After a hold the check goes and the link draws back.
const PHONE_K = 0.62
const PHONE: Vec = [-112, 10] // the phone's centre, on the face
const BUDS: Vec = [118, 20] // between the two earbuds
const MARK: Vec = [PHONE[0], PHONE[1] - 20] // the Bluetooth mark on the screen
const SEARCH = 8 // the first arc leaves
const STEP = 16
const FLY = 22
const ARCS = 3
const LINK = SEARCH + STEP * (ARCS - 1) + FLY // the link draws
const LINK_LEN = 14
const PAIRED = LINK + LINK_LEN // the check lands, the buds hop
const CLEAR = 132
const FROM: Vec = [PHONE[0] + 38, MARK[1]]
const TO: Vec = [BUDS[0] - 74, BUDS[1] - 10]

const scaled = (shapes: ReadonlyArray<Shape>): ReadonlyArray<Shape> => shapes.map((s): Shape => ({ ...s, line: typeof s.line === 'number' ? s.line / PHONE_K : s.line === false ? false : LINE / PHONE_K }))

const signal = (k: number): Layer => {
  const t = SEARCH + k * STEP
  return {
    parent: 'face',
    a: FROM,
    p: [[t, FROM, SOFT], [t + FLY, TO]],
    s: [[t - 2, [0, 0], POP], [t + 6, [100, 100], 0], [t + FLY - 6, [100, 100], IN], [t + FLY, [0, 0]]],
    shapes: [{ d: arc(FROM[0] - 24, FROM[1], 24, -50, 50), line: 7, round: true }],
  }
}

// an earbud: a round bud with a stem hanging down
const bud = ([x, y]: Vec, flip: number): ReadonlyArray<Shape> => [
  { d: pill(x - 11 + flip * 10, y + 4, 22, 62), fill: 'white', depth: 0.5 },
  { d: ellipse(x, y, 30), fill: 'white', depth: 0.7 },
  { d: ellipse(x - flip * 8, y - 2, 11), fill: 'deep', line: 4 },
]

const bluetoothPairing: Icon = {
  name: 'bluetooth-pairing',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the link: draws from phone to buds once paired, back after the hold
    { parent: 'face', shapes: [{ d: line(FROM, TO), line: 7, round: true, trim: outAndBack(0, 1, LINK, LINK_LEN, CLEAR + 8, 14) }] },
    {
      parent: 'face',
      p: PHONE,
      s: [PHONE_K * 100, PHONE_K * 100],
      shapes: scaled([
        ...phoneBody(32, 'deep'),
        { d: PHONE_SCREEN(22), fill: 'tint' },
        { d: ellipse(0, -32, 44), fill: 'main', depth: 0.3 },
        { d: line([-14, -46], [14, -18], [0, -4], [0, -60], [14, -46], [-14, -18]), line: 6, round: true },
        { d: pill(-46, 40, 92, 14), fill: 'white', line: 4 },
        { d: pill(-46, 70, 64, 14), fill: 'white', line: 4 },
      ]),
    },
    ...Array.from({ length: ARCS }, (_, k) => signal(k)),
    // the earbuds: hop together as they pair
    {
      parent: 'face',
      m: { p: outAndBack<Vec>([0, 0], [0, -18], PAIRED - 2, 8, PAIRED + 6, 12) },
      shapes: [...bud([BUDS[0] - 34, BUDS[1]], -1), ...bud([BUDS[0] + 34, BUDS[1] - 12], 1)],
    },
    { parent: 'face', a: [(FROM[0] + TO[0]) / 2, FROM[1] - 34], p: [(FROM[0] + TO[0]) / 2, FROM[1] - 34], s: popScale(PAIRED, CLEAR), shapes: checkBadge([(FROM[0] + TO[0]) / 2, FROM[1] - 34], 26, 0.5) },
    glow('root', [-170, -170], 20, popIn(PAIRED + 6, CLEAR - 16)),
    glow('root', [190, -100], 14, popIn(PAIRED + 12, CLEAR - 10)),
  ],
}

export default bluetoothPairing
