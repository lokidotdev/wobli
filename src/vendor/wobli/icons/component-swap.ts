// Component Swap
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A button component sits on its frame with three variant chips below it: large, small and icon. A selector slides from chip
// to chip, and a beat behind it the button reshapes into that variant, its label shrinking and folding into a plus, with a
// little bounce each time. From the icon variant it slides back home and the button grows back to large, closing the loop.
const SWAPS = [28, 70, 128] as const // the selector starts to the next chip
const SLIDE = 16
const LAG = 4 // the button follows the selector

const CHIPS = [-96, 0, 96] // each chip's centre x
const CHIP_Y = 52
const BTN_Y = -62

// each variant: the button's box, and its label as two strokes (the second one folded onto the first until it is a plus)
type Variant = { box: readonly [number, number, number, number]; label: readonly [Vec, Vec, Vec, Vec] }
const VARIANTS: ReadonlyArray<Variant> = [
  { box: [-104, BTN_Y - 30, 208, 60], label: [[-52, BTN_Y], [52, BTN_Y], [0, BTN_Y], [0, BTN_Y]] },
  { box: [-62, BTN_Y - 26, 124, 52], label: [[-26, BTN_Y], [26, BTN_Y], [0, BTN_Y], [0, BTN_Y]] },
  { box: [-32, BTN_Y - 32, 64, 64], label: [[-14, BTN_Y], [14, BTN_Y], [0, BTN_Y - 14], [0, BTN_Y + 14]] },
]
const box = (v: number) => {
  const [x, y, w, h] = VARIANTS[v].box
  return rect(x, y, w, h, h / 2)
}
const label = (v: number) => {
  const [a, b, c, d] = VARIANTS[v].label
  return `${line(a, b)}${line(c, d)}`
}

// on each swap: from this variant to the next, the last one back to the first
const cycle = <T,>(f: (v: number) => T, delay: number, len: number): Track<T> =>
  SWAPS.flatMap((t, i): ReadonlyArray<Key<T>> => [[t + delay, f(i), SNAP], [t + delay + len, f((i + 1) % VARIANTS.length), 0]])

const SELECT: Track<Vec> = cycle((v): Vec => [CHIPS[v], 0], 0, SLIDE)
const BOUNCE: Track<Vec> = SWAPS.flatMap((t) => outAndBack<Vec>([100, 100], [107, 107], t + LAG + SLIDE - 4, 6, t + LAG + SLIDE + 2, 10))

// the chips' glyphs: a long bar, a short bar, a dot with a plus
const GLYPHS: ReadonlyArray<ReadonlyArray<Shape>> = [
  [{ d: pill(CHIPS[0] - 22, CHIP_Y - 6, 44, 12), fill: 'ink', line: false }],
  [{ d: pill(CHIPS[1] - 12, CHIP_Y - 6, 24, 12), fill: 'ink', line: false }],
  [{ d: ellipse(CHIPS[2], CHIP_Y, 8), fill: 'ink', line: false }],
]

const componentSwap: Icon = {
  name: 'component-swap',
  frames: 180,
  still: 110,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 266], s: [100, 100], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-160, -140, 320, 236, 24), fill: 'white', depth: 1 },
        { d: poly([[-132, -150], [-118, -164], [-104, -150], [-118, -136]], 3), fill: 'main', depth: 0.5 },
        { d: line([-94, -150], [-40, -150]), line: 5, round: true },
        { d: rect(-152, 18, 304, 68, 20), fill: 'paper', depth: 0.2 },
      ],
    },
    // the selector slides under the chips
    { parent: 'face', p: SELECT, shapes: [{ d: pill(-52, CHIP_Y - 30, 104, 60), fill: 'gold', depth: 0.2 }] },
    { parent: 'face', shapes: [...CHIPS.map((x): Shape => ({ d: pill(x - 32, CHIP_Y - 15, 64, 30), fill: 'white', depth: 0.3 })), ...GLYPHS.flat()] },
    // the button reshapes a beat behind the selector, bouncing as it lands
    {
      parent: 'face',
      a: [0, BTN_Y],
      p: [0, BTN_Y],
      s: BOUNCE,
      shapes: [
        { d: cycle(box, LAG, SLIDE), fill: 'main', depth: 0.7 },
        { d: cycle(label, LAG, SLIDE), line: 8, round: true },
      ],
    },
    glow('root', [-200, -150], 18, popIn(SWAPS[1] + LAG + SLIDE, SWAPS[2] - 4)),
    glow('root', [190, -40], 14, popIn(SWAPS[1] + LAG + SLIDE + 6, SWAPS[2])),
  ],
}

export default componentSwap
