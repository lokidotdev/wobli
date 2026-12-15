// Carbon Footprint
import { arc, ellipse, line, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A footprint stands on a gauge card with the needle up in the red. The footprint shrinks step by step as the needle swings
// back round toward green, and on the last step it turns green and a leaf sprouts beside it with a sparkle. After the hold
// the leaf folds away, the footprint grows back and the needle swings up again.
const HEEL: Vec = [0, 64] // the footprint's heel, in its own drawing
const FOOT: Vec = [-80, 100] // where the heel stands on the card
const GAUGE: Vec = [110, 60]
const STEPS = [14, 34, 54] // it shrinks a step
const STEP = 12
const SIZES = [84, 70, 58, 48]
const ANGLES = [-30, -75, -110, -150] // the needle, from red to green
const GREEN = STEPS[2] + STEP // it turns green, the leaf sprouts
const BACK = 134 // it all goes back
const BACK_LEN = 26

// the sole and five toes, the footprint of a right foot
const FOOT_SHAPES = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: 'M-46 -10C-60 -70 -44 -150 6 -150C46 -150 54 -100 44 -60C36 -30 30 -10 30 20C30 50 10 64 -10 64C-34 64 -40 40 -46 -10Z', fill, depth: 0.6 },
  ...([[-36, -176, 14], [-4, -190, 12], [24, -186, 11], [46, -172, 9], [60, -152, 8]] as const).map(([x, y, r]): Shape => ({ d: ellipse(x, y, r), fill, depth: 0.6 })),
]

const carbonFootprint: Icon = {
  name: 'carbon-footprint',
  frames: 180,
  still: GREEN + 34,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 280], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-190, -130, 380, 260, 28), fill: 'white', depth: 1 },
        // the gauge: a half dial, red on the right, green on the left
        { d: arc(GAUGE[0], GAUGE[1], 70, 180, 270), line: 14 },
        { d: arc(GAUGE[0], GAUGE[1], 70, 270, 360), line: 14 },
        { d: ellipse(GAUGE[0] - 62, GAUGE[1] - 20, 9), fill: 'ok', line: 3 },
        { d: ellipse(GAUGE[0] + 62, GAUGE[1] - 20, 9), fill: 'hot', line: 3 },
      ],
    },
    // the needle, swinging back toward green a step at a time
    {
      parent: 'card',
      a: GAUGE,
      p: GAUGE,
      r: [
        [0, ANGLES[0]],
        ...STEPS.flatMap((t, i) => [[t, ANGLES[i], SOFT], [t + STEP, ANGLES[i + 1], 0]] as const),
        [BACK, ANGLES[3], IN],
        [BACK + BACK_LEN, ANGLES[0]],
      ],
      shapes: [{ d: rect(GAUGE[0] - 6, GAUGE[1] - 6, 64, 12, 6), fill: 'deep', depth: 0.4 }, { d: ellipse(GAUGE[0], GAUGE[1], 12), fill: 'deep', depth: 0.5 }],
    },
    // the footprint: grey and big, shrinking a step on each; the green one pops in over it on the last
    {
      id: 'foot',
      parent: 'card',
      a: HEEL,
      p: FOOT,
      s: [
        [0, [SIZES[0], SIZES[0]]],
        ...STEPS.flatMap((t, i) => [[t, [SIZES[i], SIZES[i]], SOFT], [t + STEP, [SIZES[i + 1], SIZES[i + 1]], 0]] as const),
        [BACK, [SIZES[3], SIZES[3]], IN],
        [BACK + BACK_LEN, [SIZES[0], SIZES[0]]],
      ],
      shapes: FOOT_SHAPES('grey'),
    },
    { parent: 'foot', a: [0, -60], p: [0, -60], s: popScale(GREEN, BACK - 6), shapes: FOOT_SHAPES('ok') },
    // the leaf sprouting beside it
    {
      parent: 'card',
      a: [10, 80],
      p: [10, 80],
      s: outAndBack<Vec>([0, 0], [100, 100], GREEN + 4, 14, BACK - 10, 12),
      shapes: [
        { d: line([10, 80], [26, 50]), line: 5, round: true },
        { d: poly([[26, 50], [50, 20], [62, 30], [44, 58]], [2, 14, 14, 4]), fill: 'ok', depth: 0.4 },
      ],
    },
    glow('root', [180, -170], 22, popIn(GREEN + 4, BACK - 10)),
    glow('root', [-210, -60], 15, popIn(GREEN + 10, BACK - 6)),
  ],
}

export default carbonFootprint
