// Barcode Scan
import { poly, rect } from '../engine.ts'
import { EASY } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, popIn, wave } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A taped shipping box with a barcode label, and a handheld scanner beside it. The scanner leans in, its red beam sweeps across
// the barcode and back, and it beeps: its little screen turns green, a wave rings out and a check pops onto the label, with a
// sparkle. After the hold the check goes and the scanner leans back.
const LABEL = { x: -120, y: -10, w: 170, h: 110 }
const BARS = [0, 8, 14, 26, 32, 44, 50, 58, 70, 78, 90, 98, 112, 120, 128] // each bar's x along the label
const WIDE = new Set([14, 44, 78, 112])
const LEAN = 6 // the scanner leans in
const LEAN_LEN = 12
const SWEEP = LEAN + LEAN_LEN // the beam crosses the barcode
const SWEEP_LEN = 16
const BEEP = SWEEP + SWEEP_LEN * 2 // and has come back: the beep
const CLEAR = 132
const BAR_X0 = LABEL.x + 20
const BAR_SPAN = 136
const BEAM: Track<Vec> = [[SWEEP, [0, 0], EASY], [SWEEP + SWEEP_LEN, [BAR_SPAN, 0], EASY], [BEEP, [0, 0]]]
const SCANNER: Vec = [64, -100] // the scanner's nose, on the face
const BADGE: Vec = [LABEL.x + 4, LABEL.y + 4]

const box = (): ReadonlyArray<Shape> => [
  { d: rect(-180, -150, 300, 300, 22), fill: 'gold', depth: 1 },
  { d: rect(-46, -150, 32, 120, 4), fill: 'paper', depth: 0.1 },
  { d: rect(LABEL.x, LABEL.y, LABEL.w, LABEL.h, 12), fill: 'white', depth: 0.3 },
  ...BARS.map((x): Shape => ({ d: rect(BAR_X0 + x, LABEL.y + 18, WIDE.has(x) ? 7 : 3, 64, 1), fill: 'ink', line: false })),
]

// the scanner, its nose at SCANNER: a head pointing left with a screen, and a grip below
const scanner = (): ReadonlyArray<Shape> => {
  const [x, y] = SCANNER
  return [
    { d: poly([[x + 70, y + 20], [x + 100, y + 20], [x + 116, y + 120], [x + 84, y + 124]], 12), fill: 'deep', depth: 0.8 },
    { d: rect(x, y - 30, 130, 60, 22), fill: 'deep', depth: 0.8 },
    { d: rect(x + 66, y - 16, 44, 26, 8), fill: 'grey', depth: 0.2 },
  ]
}

const barcodeScan: Icon = {
  name: 'barcode-scan',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [236, 270], s: [92, 92], shapes: [] },
    { id: 'box', parent: 'root', tilt: FACE, shapes: box() },
    // the beam: a red bar standing over the barcode, sweeping across and back
    { parent: 'box', p: BEAM, ip: SWEEP, op: BEEP, shapes: [{ d: rect(BAR_X0 - 4, LABEL.y + 8, 6, 84, 3), fill: 'hot', line: false }] },
    { parent: 'box', a: BADGE, p: BADGE, m: popIn(BEEP, CLEAR), shapes: checkBadge(BADGE, 26, 0.5) },
    {
      id: 'scanner',
      parent: 'box',
      a: [SCANNER[0] + 100, SCANNER[1] + 120],
      p: [SCANNER[0] + 100, SCANNER[1] + 120],
      r: outAndBack(0, -10, LEAN, LEAN_LEN, CLEAR + 4, 20),
      m: hit(BEEP, [4, 0], 0.5),
      shapes: scanner(),
    },
    { parent: 'scanner', a: [SCANNER[0] + 88, SCANNER[1] - 3], p: [SCANNER[0] + 88, SCANNER[1] - 3], m: popIn(BEEP, CLEAR), shapes: [{ d: rect(SCANNER[0] + 66, SCANNER[1] - 16, 44, 26, 8), fill: 'ok', depth: 0.2 }] },
    wave('scanner', [SCANNER[0] + 60, SCANNER[1] - 34], 40, BEEP),
    glow('root', [-190, -200], 22, popIn(BEEP + 4, CLEAR - 8)),
    glow('root', [190, 140], 15, popIn(BEEP + 10, CLEAR - 2)),
  ],
}

export default barcodeScan
