// Performance Review
import { ellipse, line, rect, star } from '../engine.ts'
import { twinkle } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A profile card with five empty star slots over a small chart. The stars fill gold one by one, left to right; then the bars
// rise out of their baseline one after another, the last one green, and on the frame it tops out the card pops and two
// sparkles answer. After the hold the bars sink back, last up first down, and the stars empty, last in first out.
const STAR_Y = -40
const STARS: ReadonlyArray<Vec> = [-96, -48, 0, 48, 96].map((x): Vec => [x, STAR_Y])
const STAR_R = 20
const FIRST = 12 // the first star pops in
const GAP = 8
const EMPTY = 140 // the stars start emptying, last first
const EMPTY_GAP = 3

const BASE = 120 // the chart's baseline: bars grow out of it and sink back into it
const BAR_W = 38
const BARS = [32, 50, 68, 88]
const BAR_X = (i: number) => -96 + i * 50
const RISE = FIRST + GAP * 4 + 6 // the bars start as the fifth star settles
const STAGGER = 8
const GROW = 22
const TOP = RISE + STAGGER * (BARS.length - 1) + GROW // the last bar tops out: the card pops
const SINK = 122
const SINK_LEN = 18
const FLAT: Vec = [100, 0]
const FULL: Vec = [100, 100]

const goldStar = ([x, y]: Vec, i: number): Layer => ({
  parent: 'card',
  a: [x, y],
  p: [x, y],
  m: [twinkle(FIRST + i * GAP), twinkle(EMPTY + (STARS.length - 1 - i) * EMPTY_GAP, true)],
  shapes: [{ d: star(x, y, STAR_R, 0.48, 5, 3), fill: 'gold', depth: 0.5 }],
})

const bar = (h: number, i: number): Layer => {
  const start = RISE + i * STAGGER
  const down = SINK + (BARS.length - 1 - i) * 6
  const x = BAR_X(i)
  return {
    parent: 'card',
    a: [x + BAR_W / 2, BASE],
    p: [x + BAR_W / 2, BASE],
    ip: start,
    op: down + SINK_LEN,
    s: outAndBack<Vec>(FLAT, FULL, start, GROW, down, SINK_LEN),
    shapes: [{ d: rect(x, BASE - h, BAR_W, h, 6), fill: i === BARS.length - 1 ? 'ok' : 'main', depth: 0.4 }],
  }
}

// the profile picture: a disc with a head and shoulders on it
const portrait = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, 32), fill: 'main', depth: 0.5 },
  { d: `M${x - 20} ${y + 22}A20 18 0 0 1 ${x + 20} ${y + 22}Z`, fill: 'white' },
  { d: ellipse(x, y - 6, 11), fill: 'white' },
]

const performanceReview: Icon = {
  name: 'performance-review',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 252], s: [96, 96], m: { s: outAndBack<Vec>([100, 100], [106, 106], TOP, 6, TOP + 6, 16) }, shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-150, -164, 300, 324, 28), fill: 'white', depth: 1 },
        ...portrait([-92, -110]),
        { d: line([-44, -124], [96, -124]), line: 7, round: true },
        { d: line([-44, -98], [30, -98]) },
        ...STARS.map(([x, y]): Shape => ({ d: star(x, y, STAR_R, 0.48, 5, 3), fill: 'paper', depth: 0.2 })),
        { d: rect(-120, 4, 240, 132, 18), fill: 'paper', depth: 0.3 },
        { d: line([-106, BASE], [106, BASE]) },
      ],
    },
    ...STARS.map(goldStar),
    ...BARS.map(bar),
    glow('root', [168, -150], 24, popIn(TOP + 2, SINK - 6)),
    glow('root', [-190, -40], 16, popIn(TOP + 8, SINK)),
  ],
}

export default performanceReview
