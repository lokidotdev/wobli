// Compliance Checklist
import { line, pill, rect } from '../engine.ts'
import { EASY, IN, spring } from '../motions.ts'
import { EXT, FACE, LINE, SHIELD, SHIELD_IN, check, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A clipboard with four requirements and an empty box by each. The ticks draw themselves into the boxes one after another, top
// to bottom; on the last a shield is thrown up out of the board and springs onto its corner, the board takes the hit, and a
// sparkle answers. After the hold the shield shrinks away and the ticks erase, last first.
const ROWS = [-70, -18, 34, 86] // each requirement's middle y
const BOX: Vec = [-104, 0] // the tick box's middle x, on every row
const TICK = 12 // the first tick starts drawing
const TICK_GAP = 10
const TICK_LEN = 8
const LAST = TICK + TICK_GAP * (ROWS.length - 1) + TICK_LEN
const THROW = LAST + 2 // the shield leaves the board
const LAND = THROW + 9 // and lands on the corner
const GONE = 128 // the shield shrinks away
const ERASE = 136 // the ticks erase, last first
const ERASE_GAP = 4

const ticked = (i: number): Track<number> => {
  const [t, back] = [TICK + i * TICK_GAP, ERASE + (ROWS.length - 1 - i) * ERASE_GAP]
  return [[t, 0, EASY], [t + TICK_LEN, 1, 0], [back, 1, IN], [back + 8, 0]]
}

const SHIELD_AT: Vec = [118, 104] // the shield's middle, over the board's lower right corner, on the face
const SHIELD_K = 0.46 // the shared shield drawn at this size
const sized = (track: Track<Vec>): Track<Vec> => track.map(([t, [x, y], e]) => [t, [x * SHIELD_K, y * SHIELD_K], e] as const)

const clipboard = (): ReadonlyArray<Shape> => [
  { d: rect(-150, -150, 300, 300, 24), fill: 'deep', depth: 1 },
  { d: rect(-130, -118, 260, 252, 14), fill: 'white', depth: 0.3 },
  { d: rect(-54, -170, 108, 44, 12), fill: 'grey', depth: 0.6 },
  { d: pill(-20, -160, 40, 14), fill: 'white' },
  ...ROWS.flatMap((y, i): ReadonlyArray<Shape> => [
    { d: rect(BOX[0] - 16, y - 16, 32, 32, 8), fill: 'paper', depth: 0.2 },
    { d: line([-70, y - 6], [i % 2 ? 60 : 96, y - 6]), line: 5 },
    { d: line([-70, y + 10], [i % 2 ? 90 : 30, y + 10]), line: 4 },
  ]),
]

// thrown up out of the middle of the board, springing onto the corner
const shield: Layer = {
  parent: 'board',
  a: [0, 0],
  p: spring(SHIELD_AT, THROW, 0.6, [0, 0]),
  s: sized(popScale(THROW, GONE)),
  shapes: [
    { d: SHIELD, fill: 'ok', depth: 1 },
    { d: SHIELD_IN, fill: 'white', depth: 0.3 },
    { d: check([0, -6], 70), line: 12 },
  ],
}

const complianceChecklist: Icon = {
  name: 'compliance-checklist',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 266], s: [96, 96], shapes: [] },
    { id: 'board', parent: 'root', tilt: FACE, m: hit(LAND, [0, 7], 0.6), shapes: clipboard() },
    { parent: 'board', shapes: ROWS.map((y, i): Shape => ({ d: check([BOX[0], y], 26), line: 7, trim: ticked(i) })) },
    shield,
    glow('root', [170, -170], 22, popIn(LAND + 2, GONE - 8)),
    glow('root', [-200, -80], 15, popIn(LAND + 8, GONE - 2)),
  ],
}

export default complianceChecklist
