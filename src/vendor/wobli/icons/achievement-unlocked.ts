// Achievement Unlocked
import { line, poly, rect, ring, star } from '../engine.ts'
import { SNAP, hop } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A trophy pops up out of nothing and hops, rising with a tilt, slamming through rest and rebounding. As it lands a banner
// unrolls across its base from the middle out, then a shine sweeps the cup, and again a beat later. After the hold the banner
// rolls back into its middle and the trophy shrinks away.
const UP = 8 // the trophy pops in and hops
const UNROLL = UP + 38 // the banner unrolls as the hop slams through rest
const UNROLL_LEN = 16
const SHINES = [UNROLL + 20, UNROLL + 50]
const SWEEP = 18
const ROLL = 128 // the banner rolls back up
const GONE = ROLL + UNROLL_LEN + 2 // the trophy shrinks away

const CUP = 'M-74 -170L74 -170L68 -98Q58 -44 0 -36Q-58 -44 -68 -98Z'
const BANNER_Y = 76 // the banner's middle line, just under the base
const BASE_MID: Vec = [0, 30] // the trophy hops about its foot

// the banner: a band with notched tails folded behind it
const tail = (s: 1 | -1): string => poly([[s * 92, BANNER_Y - 14], [s * 148, BANNER_Y - 14], [s * 130, BANNER_Y + 6], [s * 148, BANNER_Y + 26], [s * 92, BANNER_Y + 26]], 3)
const banner = (): ReadonlyArray<Shape> => [
  { d: tail(-1), fill: 'hot', depth: 0.4 },
  { d: tail(1), fill: 'hot', depth: 0.4 },
  { d: rect(-118, BANNER_Y - 24, 236, 44, 8), fill: 'main', depth: 0.6 },
  { d: line([-70, BANNER_Y - 2], [70, BANNER_Y - 2]), line: 6, round: true },
]

const shine = (t: number): Layer => ({
  parent: 'trophy',
  clip: 'cup',
  p: [[t, [-160, 0], SNAP], [t + SWEEP, [160, 0]]],
  ip: t,
  op: t + SWEEP + 1,
  shapes: [{ d: poly([[-14, -176], [12, -176], [26, -30], [0, -30]], 2), fill: 'white', line: false }],
})

const achievementUnlocked: Icon = {
  name: 'achievement-unlocked',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 270], s: [106, 106], shapes: [] },
    { id: 'trophy', parent: 'root', tilt: FACE, a: BASE_MID, p: BASE_MID, m: { ...hop, at: UP }, s: popScale(UP, GONE), shapes: [] },
    {
      parent: 'trophy',
      shapes: [
        ...[-1, 1].map((s): Shape => ({ d: ring(s * 72, -128, 34, 20), fill: 'gold', depth: 0.6 })),
        { d: rect(-16, -44, 32, 46, 6), fill: 'gold', depth: 0.8 },
        { d: rect(-64, 0, 128, 44, 10), fill: 'deep', depth: 1 },
      ],
    },
    { id: 'cup', parent: 'trophy', shapes: [{ d: CUP, fill: 'gold', depth: 1 }] },
    { parent: 'trophy', shapes: [{ d: star(0, -112, 30, 0.48, 5, 3), fill: 'white', depth: 0.3 }] },
    ...SHINES.map(shine),
    {
      parent: 'trophy',
      a: [0, BANNER_Y],
      p: [0, BANNER_Y],
      s: outAndBack<Vec>([0, 100], [100, 100], UNROLL, UNROLL_LEN, ROLL, UNROLL_LEN),
      ip: UNROLL,
      op: ROLL + UNROLL_LEN,
      shapes: banner(),
    },
    glow('root', [150, -190], 24, popIn(UNROLL + 4, ROLL - 6)),
    glow('root', [-170, -140], 16, popIn(UNROLL + 10, ROLL)),
    glow('root', [-170, 40], 12, popIn(UNROLL + 16, ROLL + 4)),
  ],
}

export default achievementUnlocked
