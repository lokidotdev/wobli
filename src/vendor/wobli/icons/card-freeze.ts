// Card Freeze
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, buzz, glow, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A bank card, ready to use. Frost sweeps across it from the left edge, a snowflake badge pops onto its corner with a turn and
// the card gives a shiver, with a sparkle. After the hold the frost melts back off the way it came, the snowflake goes and the
// card is usable again.
const CARD = { x: -170, y: -108, w: 340, h: 216 }
const FREEZE = 12 // the frost starts across
const FREEZE_LEN = 30
const FROZEN = FREEZE + FREEZE_LEN // the snowflake lands, the card shivers
const THAW = 132 // the frost melts back
const THAW_LEN = 28
const FLAKE: Vec = [CARD.x + CARD.w - 46, CARD.y + 46]
const FROST: Track<Vec> = [[FREEZE, [0, 100], SOFT], [FROZEN, [100, 100], 0], [THAW, [100, 100], IN], [THAW + THAW_LEN, [0, 100]]]

// the card's face: chip, number and name lines
const details = (): ReadonlyArray<Shape> => [
  { d: rect(CARD.x + 34, CARD.y + 54, 58, 44, 10), fill: 'gold', depth: 0.3 },
  { d: line([CARD.x + 34, CARD.y + 140], [CARD.x + 250, CARD.y + 140]), line: 8, round: true },
  { d: line([CARD.x + 34, CARD.y + 178], [CARD.x + 130, CARD.y + 178]), line: 5, round: true },
  { d: ellipse(CARD.x + CARD.w - 66, CARD.y + 172, 20), fill: 'hot', depth: 0.2 },
  { d: ellipse(CARD.x + CARD.w - 42, CARD.y + 172, 20), fill: 'gold', depth: 0.2 },
]

// frost: a pale sheet of ice over the card, with a few cracks across it
const frost = (): ReadonlyArray<Shape> => [
  { d: rect(CARD.x - 4, CARD.y - 4, CARD.w + 8, CARD.h + 8, 30), fill: 'tint' },
  { d: line([CARD.x + 40, CARD.y + 196], [CARD.x + 120, CARD.y + 110], [CARD.x + 150, CARD.y + 130], [CARD.x + 220, CARD.y + 40]), line: 4, round: true },
  { d: line([CARD.x + 200, CARD.y + 200], [CARD.x + 250, CARD.y + 150], [CARD.x + 300, CARD.y + 160]), line: 4, round: true },
  { d: line([CARD.x + 30, CARD.y + 60], [CARD.x + 80, CARD.y + 30]), line: 4, round: true },
]

const flake = (): ReadonlyArray<Shape> => [
  { d: ellipse(FLAKE[0], FLAKE[1], 38), fill: 'main', depth: 0.6 },
  ...[0, 60, 120].map((deg): Shape => {
    const [dx, dy] = [Math.cos((deg * Math.PI) / 180) * 22, Math.sin((deg * Math.PI) / 180) * 22]
    return { d: line([FLAKE[0] - dx, FLAKE[1] - dy], [FLAKE[0] + dx, FLAKE[1] + dy]), line: 6, round: true }
  }),
  // a little V at the tip of each arm
  ...[0, 60, 120, 180, 240, 300].map((deg): Shape => {
    const at = (d: number, r: number): Vec => [FLAKE[0] + Math.cos((d * Math.PI) / 180) * r, FLAKE[1] + Math.sin((d * Math.PI) / 180) * r]
    return { d: line(at(deg - 28, 22), at(deg, 14), at(deg + 28, 22)), line: 4, round: true }
  }),
]

const cardFreeze: Icon = {
  name: 'card-freeze',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    { id: 'card', parent: 'root', tilt: FACE, a: [0, 0], m: buzz(FROZEN, 3, 4), shapes: [{ d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'deep', depth: 1 }] },
    // the frost grows from the card's left edge, masked to the card; the chip and lines still show through it
    { parent: 'card', clip: 'card', a: [CARD.x, 0], p: [CARD.x, 0], s: FROST, ip: FREEZE, op: THAW + THAW_LEN, shapes: frost() },
    { parent: 'card', shapes: details() },
    { parent: 'card', a: FLAKE, p: FLAKE, r: [[FROZEN - 4, -90, SOFT], [FROZEN + 20, 0]], m: popIn(FROZEN - 4, THAW - 6), shapes: flake() },
    glow('root', [190, -170], 22, popIn(FROZEN + 4, THAW - 10)),
    glow('root', [-200, -90], 15, popIn(FROZEN + 10, THAW - 4)),
  ],
}

export default cardFreeze
