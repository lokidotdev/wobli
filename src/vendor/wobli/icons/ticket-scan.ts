// Ticket Scan
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, check, facePoint, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A phone with a ticket code on its screen is held up to the reader at the entry gate. The phone moves in under the reader,
// a scan line sweeps down the code, the reader's light turns green with a check and the gate arm swings open. The phone
// pulls back the way it came; after the hold the light goes and the arm swings shut.
const READER: Vec = [60, -40] // the reader post's centre, on the face
const PHONE: Vec = [-150, 70] // where the phone waits, on the face
const NEAR: Vec = [-40, 10] // where it is held to be scanned
const CODE = { x: -48, y: -100, size: 96 }
const CELL = CODE.size / 6
const CELLS: ReadonlyArray<Vec> = [[0, 0], [1, 0], [0, 1], [4, 0], [5, 0], [5, 1], [0, 4], [0, 5], [1, 5], [3, 2], [2, 3], [4, 3], [3, 4], [5, 5], [4, 5], [2, 1]]

const HOLD_UP = 8 // the phone moves in
const HOLD_LEN = 18
const SCAN = HOLD_UP + HOLD_LEN + 2 // the line sweeps the code
const SCAN_LEN = 20
const OK = SCAN + SCAN_LEN // the light turns green, the arm opens
const PULL = OK + 14 // the phone pulls back
const SHUT = 136 // the light goes, the arm swings shut

const MOVE = (() => {
  const [a, b] = [facePoint(...PHONE), facePoint(...NEAR)]
  return [b[0] - a[0], b[1] - a[1]] as Vec
})()

const ticketScan: Icon = {
  name: 'ticket-scan',
  frames: 180,
  still: OK + 24,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 262], s: [96, 96], shapes: [] },
    // the gate: an upright reader post with its light, and the arm hinged at its foot
    {
      id: 'gate',
      parent: 'root',
      tilt: FACE,
      p: facePoint(...READER),
      shapes: [
        { d: rect(-40, -120, 80, 250, 20), fill: 'deep', depth: 1 },
        { d: rect(-28, -104, 56, 70, 12), fill: 'grey', depth: 0.3 },
        { d: ellipse(0, -69, 18), fill: 'white', line: 4 },
      ],
    },
    { parent: 'gate', a: [0, -69], p: [0, -69], s: popScale(OK, SHUT), shapes: [{ d: ellipse(0, -69, 22), fill: 'ok', depth: 0.3 }, { d: check([0, -69], 18), line: 5 }] },
    {
      parent: 'gate',
      a: [40, 40],
      p: [40, 40],
      r: outAndBack(0, -80, OK + 2, 18, SHUT + 6, 18),
      shapes: [
        { d: rect(40, 28, 150, 24, 12), fill: 'white', depth: 0.5 },
        ...[70, 120].map((x): Shape => ({ d: rect(x, 28, 24, 24, 0), fill: 'main', line: 4 })),
        { d: ellipse(40, 40, 14), fill: 'grey', depth: 0.6 },
      ],
    },
    // the phone, held up to the reader and taken back
    {
      id: 'phone',
      parent: 'root',
      tilt: FACE,
      p: facePoint(...PHONE),
      s: [72, 72],
      m: { p: outAndBack<Vec>([0, 0], MOVE, HOLD_UP, HOLD_LEN, PULL, HOLD_LEN) },
      shapes: [
        ...phoneBody(32, 'deep'),
        { d: PHONE_SCREEN(22), fill: 'white' },
        { d: rect(-56, -124, 112, 20, 8), fill: 'main', line: 4 },
        ...CELLS.map(([cx, cy]): Shape => ({ d: rect(CODE.x + cx * CELL + 1, CODE.y + cy * CELL + 1, CELL - 2, CELL - 2, 2), fill: 'ink', line: false })),
        { d: line([-48, 40], [48, 40]), round: true },
        { d: line([-48, 64], [20, 64]), line: 4, round: true },
      ],
    },
    // the scan line sweeping down the code
    {
      parent: 'phone',
      m: { p: [[SCAN, [0, 0]], [SCAN + SCAN_LEN, [0, CODE.size]]] },
      ip: SCAN,
      op: SCAN + SCAN_LEN + 1,
      shapes: [{ d: rect(-62, CODE.y - 4, 124, 8, 4), fill: 'hot', line: 3 }],
    },
    glow('root', [180, -200], 22, popIn(OK + 4, SHUT - 10)),
    glow('root', [-210, -80], 15, popIn(OK + 10, SHUT - 6)),
  ],
}

export default ticketScan
