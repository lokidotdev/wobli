// Treasure Chest
import { ellipse, poly, rect } from '../engine.ts'
import { EASY, IN, SOFT, spring } from '../motions.ts'
import { EXT, FACE, LINE, coin, facePoint, glow, hit, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A closed treasure chest. Its lid swings up off its back corner, and out of the dark mouth coins and gems burst upward and
// spring to a scatter above it, the chest kicked down by the burst. After the hold the loot pops away, the lid swings shut on an
// ease in and the chest takes the slam.
const OPEN = 12 // the lid starts to open
const OPEN_LEN = 14
const BURST = OPEN + OPEN_LEN - 2 // the loot bursts out
const LOOT_OUT = 106 // the loot pops away
const SHUT = 124 // the lid swings shut
const SHUT_LEN = 12
const SLAM = SHUT + SHUT_LEN

const HINGE: Vec = [-136, -40] // the lid's back corner
const MOUTH: Vec = facePoint(0, -46) // where the loot leaves, in the root's space

const LID = 'M-136 -40L-136 -92Q0 -156 136 -92L136 -40Z'
const chest = (): ReadonlyArray<Shape> => [
  { d: rect(-130, -46, 260, 146, 16), fill: 'deep', depth: 1 },
  { d: rect(-122, -50, 244, 22, 6), fill: 'ink' }, // the dark inside, hidden while the lid is down
  ...[-96, 72].map((x): Shape => ({ d: rect(x, -28, 24, 128, 4), fill: 'gold', depth: 0.2 })),
  { d: rect(-24, -32, 48, 52, 10), fill: 'gold', depth: 0.5 },
  { d: ellipse(0, -12, 7), fill: 'ink', line: false },
  { d: poly([[-4, -10], [4, -10], [6, 6], [-6, 6]], 1), fill: 'ink', line: false },
]
const lid = (): ReadonlyArray<Shape> => [
  { d: LID, fill: 'deep', depth: 1 },
  ...[-96, 72].map((x): Shape => ({ d: rect(x, -116 + Math.abs(x + 12) * 0.08, 24, 76 - Math.abs(x + 12) * 0.08, 4), fill: 'gold', depth: 0.2 })),
]

// the loot: where it springs to from the mouth, and what it is
type Loot = readonly [Vec, 'coin' | 'gem', Shape['fill']]
const LOOT: ReadonlyArray<Loot> = [
  [[-100, -120], 'coin', 'gold'],
  [[-24, -150], 'gem', 'ok'],
  [[56, -136], 'coin', 'gold'],
  [[120, -80], 'gem', 'main'],
  [[-128, -50], 'gem', 'main'],
  [[14, -96], 'coin', 'gold'],
]
const gem = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: poly([[-22, -8], [-12, -22], [12, -22], [22, -8], [0, 22]], 2), fill, depth: 0.5 },
  { d: poly([[-22, -8], [22, -8]], 0), line: 3 },
]
const piece = ([to, kind, fill]: Loot, i: number): Layer => {
  const t = BURST + i * 3
  return {
    parent: 'root',
    p: MOUTH,
    m: [{ p: spring(to, t, 0.6), r: [[t, 0, EASY], [t + 30, kind === 'gem' ? 18 * (i % 2 ? -1 : 1) : 0]] }, ...popIn(t, LOOT_OUT + (LOOT.length - 1 - i) * 3)],
    shapes: kind === 'coin' ? coin(26, 0.6) : gem(fill),
  }
}

const treasureChest: Icon = {
  name: 'treasure-chest',
  frames: 180,
  still: 92,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 300], s: [96, 96], shapes: [] },
    { id: 'box', parent: 'root', tilt: FACE, m: [hit(BURST, [0, 6], 0.6), hit(SLAM, [0, 7], 0.4)], shapes: chest() },
    {
      parent: 'box',
      a: HINGE,
      p: [[OPEN, HINGE, SOFT], [OPEN + OPEN_LEN, [HINGE[0] + 6, HINGE[1] - 30], 0], [SHUT, [HINGE[0] + 6, HINGE[1] - 30], IN], [SLAM, HINGE]],
      r: [[OPEN, 0, SOFT], [OPEN + OPEN_LEN, -24, 0], [SHUT, -24, IN], [SLAM, 0]],
      shapes: lid(),
    },
    ...LOOT.map(piece), // in front of the open lid
    glow('root', [170, -210], 22, popIn(BURST + 14, LOOT_OUT - 6)),
    glow('root', [-190, -150], 15, popIn(BURST + 20, LOOT_OUT)),
  ],
}

export default treasureChest
