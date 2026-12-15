// Team Celebration
import { ellipse, pill, rect } from '../engine.ts'
import { twinkle } from '../motions.ts'
import { EXT, FACE, LINE, confetti, facePoint, glow, hit, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'
import type { Bit } from '../parts.ts'

// A two tier cake in front of three teammates. The candles light one by one, left to right; on the last, confetti bursts up out
// of the cake, the cake takes the kick, and the team jumps one after another. After the hold the confetti goes, the flames
// are blown out right to left, and the loop closes on the unlit cake.
const CANDLES = [-36, 0, 36] // candle x on the cake's face
const WICK = -104 // the top of each candle
const LIGHT = [10, 18, 26] // each flame pops on
const BURST = LIGHT[2] + 14 // confetti leaves the cake
const JUMP = [BURST + 2, BURST + 7, BURST + 12] // the team jumps, staggered
const AIR = 12 // frames up, and frames down
const LEAVE = 128 // the confetti starts to go
const BLOW = 146 // the flames go out, right first

const CAKE: Vec = facePoint(0, 70) // the cake stands at the front of the face
const TOP: Vec = (([x, y]) => [CAKE[0] + x, CAKE[1] + y])(facePoint(0, -66)) // confetti bursts from the top tier
// where each teammate stands, a row behind the cake
const FEET: ReadonlyArray<Vec> = [-120, 0, 120].map((x) => facePoint(x, -40))
const PERSON: Vec = [80, 80]

// a standing teammate, upright, feet at 0 0: base disc, shoulders, head
const teammate = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: ellipse(0, 2, 44, 18), fill: 'white', depth: 0.4 },
  { d: 'M-36 0L-36 -34A36 34 0 0 1 36 -34L36 0Z', fill, depth: 0.7 },
  { d: ellipse(0, -94, 25), fill, depth: 0.6 },
]

// the cake as one upright silhouette: plate, bottom tier with its icing drip, top tier, candles
const DRIP = 'M-110 -6L110 -6L110 22Q96 38 84 22Q70 44 54 22Q38 38 24 22Q8 44 -8 22Q-24 38 -38 22Q-54 44 -70 22Q-86 38 -98 22Q-106 30 -110 22Z'
const cake = (): ReadonlyArray<Shape> => [
  { d: pill(-140, 82, 280, 26), fill: 'white', depth: 0.6 },
  { d: rect(-110, -6, 220, 96, 16), fill: 'main', depth: 1 },
  { d: DRIP, fill: 'white' },
  { d: rect(-74, -66, 148, 66, 14), fill: 'tint', depth: 1 },
  ...CANDLES.map((x): Shape => ({ d: rect(x - 7, WICK, 14, -66 - WICK, 4), fill: 'white', depth: 0.4 })),
]

// a flame on top of candle x, as its own layer so it can pop about its foot
const flame = (x: number, i: number): Layer => ({
  parent: 'cake',
  a: [x, WICK],
  p: [x, WICK],
  m: [twinkle(LIGHT[i]), twinkle(BLOW + (CANDLES.length - 1 - i) * 4, true)],
  shapes: [{ d: `M${x} ${WICK - 34}C${x + 14} ${WICK - 16} ${x + 12} ${WICK - 4} ${x} ${WICK - 2}C${x - 12} ${WICK - 4} ${x - 14} ${WICK - 16} ${x} ${WICK - 34}Z`, fill: 'gold', depth: 0.3 }],
})

const BITS: ReadonlyArray<Bit> = [
  [[-75, -140], 'gold', 40],
  [[40, -165], 'hot', -30],
  [[-128, -56], 'deep', 70],
  [[155, -150], 'deep', -50],
  [[150, -30], 'gold', 25],
  [[-140, -150], 'hot', -60],
]

const person = (i: number): Layer => ({
  parent: 'root',
  p: FEET[i],
  s: PERSON,
  m: { p: outAndBack<Vec>([0, 0], [0, -30], JUMP[i], AIR, JUMP[i] + AIR, AIR) },
  shapes: teammate(i === 1 ? 'deep' : 'ok'),
})

const teamCelebration: Icon = {
  name: 'team-celebration',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [240, 284], shapes: [] },
    person(1),
    person(0),
    person(2),
    { id: 'cake', parent: 'root', tilt: FACE, p: CAKE, m: hit(BURST, [0, 6], 0.6), shapes: cake() },
    ...CANDLES.map(flame),
    ...confetti('root', TOP, BITS, BURST, LEAVE),
    glow('root', [170, -170], 22, popIn(BURST + 6, LEAVE - 6)),
    glow('root', [-176, -150], 15, popIn(BURST + 12, LEAVE)),
  ],
}

export default teamCelebration
