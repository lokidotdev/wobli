// Type Scale
import { line, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track } from '../engine.ts'

// A type specimen card. Four sizes of type pop onto it one by one from the bottom up, each a step bigger than the last, a
// letter A and a line of text at that size, while an arrow climbs the margin beside them. When the largest lands the arrow's
// head pops on and a sparkle lands. After the hold the sizes pop away from the top down and the arrow draws back.
const SIZES = [22, 30, 40, 54] // each row's letter height, smallest first
const BASES = [102, 50, -14, -96] // each row's baseline, bottom up
const LEFT = -122
const RIGHT = 92
const ARROW_X = 130
const ARROW: readonly [number, number] = [BASES[0], BASES[3] - SIZES[3] + 6]

const STEP = 14
const popAt = (i: number) => 12 + i * STEP
const TOP = popAt(SIZES.length - 1) // the largest lands
const CLEAR = 128 // the sizes pop away, top first
const leaveAt = (i: number) => CLEAR + (SIZES.length - 1 - i) * 5

const CLIMB: Track<number> = outAndBack(0, 1, popAt(0), TOP - popAt(0) + 8, leaveAt(0) + 6, 16)

// a letter A of height h on a gold tile, standing on its baseline at x y, and a line of text after it at that size
const row = (i: number): Layer => {
  const h = SIZES[i]
  const [x, y] = [LEFT, BASES[i]]
  const w = h * 0.86
  const weight = 3 + h * 0.1
  return {
    parent: 'face',
    a: [x, y],
    p: [x, y],
    s: popScale(popAt(i), leaveAt(i)),
    shapes: [
      { d: rect(x - 8, y - h - 8, w + 16, h + 16, 6 + h * 0.12), fill: 'gold', depth: 0.4 },
      { d: line([x, y], [x + w / 2, y - h], [x + w, y]), line: weight },
      { d: line([x + w * 0.24, y - h * 0.36], [x + w * 0.76, y - h * 0.36]), line: weight },
      { d: line([x + w + 26, y - h * 0.4], [RIGHT - (3 - i) * 18, y - h * 0.4]), line: Math.max(4, h * 0.22), round: true },
    ],
  }
}

const typeScale: Icon = {
  name: 'type-scale',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-150, -170, 310, 300, 26), fill: 'white', depth: 1 },
        { d: rect(ARROW_X - 14, ARROW[1] - 12, 28, ARROW[0] - ARROW[1] + 24, 14), fill: 'tint', depth: 0.2 },
      ],
    },
    ...SIZES.map((_, i) => row(i)),
    // the arrow climbing the margin
    { parent: 'face', shapes: [{ d: line([ARROW_X, ARROW[0]], [ARROW_X, ARROW[1]]), line: 7, round: true, trim: CLIMB }] },
    {
      parent: 'face',
      a: [ARROW_X, ARROW[1]],
      p: [ARROW_X, ARROW[1]],
      s: popScale(TOP + 8, CLEAR),
      shapes: [{ d: poly([[ARROW_X, ARROW[1] - 14], [ARROW_X + 14, ARROW[1] + 6], [ARROW_X - 14, ARROW[1] + 6]], 3), fill: 'main', depth: 0.5 }],
    },
    glow('root', [-206, -170], 20, popIn(TOP + 10, CLEAR - 10)),
    glow('root', [210, -60], 14, popIn(TOP + 16, CLEAR - 4)),
  ],
}

export default typeScale
