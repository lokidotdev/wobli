// Archive Box
import { line, pill, poly, rect } from '../engine.ts'
import { DROP, IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale, sheet } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// An archive box stands open, its lid tipped up off the back. Three documents drop into it one after another, each vanishing
// behind the front as it falls in, and the box takes each; then the lid swings shut on an ease in, the box takes the slam and a
// sparkle answers. After the hold the lid lifts open again, ready for the next files.
const TOP = -40 // the box's open top edge on the face
const DOCS: ReadonlyArray<readonly [number, Shape['fill'], 'doc' | 'img' | 'pdf', number]> = [
  [-50, 'main', 'doc', -8],
  [20, 'gold', 'pdf', 6],
  [-10, 'ok', 'img', -4],
]
const FALL = 10 // the first document lets go
const FALL_GAP = 12
const FALL_LEN = 16
const LANDS = DOCS.map((_, i) => FALL + i * FALL_GAP + FALL_LEN)
const SHUT = LANDS[DOCS.length - 1] + 6 // the lid swings shut
const SHUT_LEN = 12
const SLAM = SHUT + SHUT_LEN
const OPEN = 140 // the lid lifts open again
const OPEN_LEN = 16
const HINGE: Vec = [-150, TOP] // the lid tips about its back left corner
const OPEN_P: Vec = [-6, -60] // where the lid sits open, off its hinge
const OPEN_R = -24
const ABOVE = 210 // how far above its landing a document starts

const doc = ([x, tag, kind, turn]: (typeof DOCS)[number], i: number): Layer => {
  const t = FALL + i * FALL_GAP
  const rest: Vec = [x, TOP + 30]
  return {
    parent: 'box',
    a: rest,
    p: [[t, [rest[0], rest[1] - ABOVE], DROP], [t + FALL_LEN, [rest[0], rest[1] + 40]]],
    r: turn,
    s: popScale(t - 10, t + FALL_LEN + 30),
    ip: t - 10,
    op: t + FALL_LEN,
    shapes: sheet(84, 108, tag, kind, rest[0], rest[1]),
  }
}

const front = (): ReadonlyArray<Shape> => [
  { d: rect(-140, TOP, 280, 160, 14), fill: 'gold', depth: 1 },
  { d: rect(-70, TOP + 30, 140, 64, 8), fill: 'white', depth: 0.3 },
  { d: line([-48, TOP + 52], [48, TOP + 52]), line: 5 },
  { d: line([-48, TOP + 72], [16, TOP + 72]), line: 4 },
  { d: pill(-30, TOP + 112, 60, 18), fill: 'ink', line: false },
]
const lid = (): ReadonlyArray<Shape> => [
  { d: poly([[-150, TOP - 34], [150, TOP - 34], [150, TOP + 8], [-150, TOP + 8]], 10), fill: 'gold', depth: 1 },
]

const OPEN_AT: Vec = [HINGE[0] + OPEN_P[0], HINGE[1] + OPEN_P[1]]
const lidLayer: Layer = {
  parent: 'box',
  a: HINGE,
  p: [[SHUT, OPEN_AT, IN], [SLAM, HINGE, 0], [OPEN, HINGE, SOFT], [OPEN + OPEN_LEN, OPEN_AT]],
  r: [[SHUT, OPEN_R, IN], [SLAM, 0, 0], [OPEN, 0, SOFT], [OPEN + OPEN_LEN, OPEN_R]],
  shapes: lid(),
}

const archiveBox: Icon = {
  name: 'archive-box',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 292], s: [100, 100], shapes: [] },
    { id: 'box', parent: 'root', tilt: FACE, m: [...LANDS.map((t) => hit(t, [0, 4], 0.4)), hit(SLAM, [0, 8], 0.6)], shapes: [] },
    { parent: 'box', shapes: [{ d: rect(-134, TOP - 6, 268, 24, 6), fill: 'ink', line: false }] }, // the dark inside
    // the lid draws behind the falling documents while it is open, and in front of the box once it swings shut
    { ...lidLayer, op: SHUT },
    ...DOCS.map(doc),
    { parent: 'box', shapes: front() },
    { ...lidLayer, ip: SHUT },
    glow('root', [170, -170], 22, popIn(SLAM + 2, OPEN - 8)),
    glow('root', [-200, -90], 15, popIn(SLAM + 8, OPEN - 2)),
  ],
}

export default archiveBox
