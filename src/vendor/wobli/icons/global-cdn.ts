// Global CDN
import { ellipse, line, poly } from '../engine.ts'
import { EXT, LINE, glow, outAndBack, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A globe with five dark edge nodes on it. One after another the nodes light up gold, each sending out a ring, and as each
// one lights an arc draws over to it from the one before, stitching the network together; a sparkle lands when the last
// joins. After the hold the arcs draw back, last first, and the nodes go dark.
const R = 128 // the globe's radius
const NODES: ReadonlyArray<Vec> = [
  [-70, -62],
  [36, -88],
  [86, 8],
  [-4, 46],
  [-78, 64],
]
const FIRST = 12 // the first node lights
const STEP = 14
const lightAt = (i: number) => FIRST + i * STEP
const ARC_LEN = 12 // an arc draws over to each node as it lights
const LAST = lightAt(NODES.length - 1)
const CLEAR = 124 // arcs draw back, last first
const DARK = CLEAR + 4 // nodes go dark, last first
const backAt = (i: number) => CLEAR + (NODES.length - 1 - i) * 5

// an arc from one node to the next, bowed away from the globe's middle
const arc = (a: Vec, b: Vec): string => {
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const k = 64 / (Math.hypot(mx, my) || 1)
  return `M${a[0]} ${a[1]}Q${mx + mx * k} ${my + my * k} ${b[0]} ${b[1]}`
}

// the land: two soft blobs
const LAND: ReadonlyArray<Shape> = [
  { d: poly([[-96, -66], [-40, -96], [-6, -60], [-34, -20], [-80, -18], [-108, -36]], 18), fill: 'ok', depth: 0.2 },
  { d: poly([[10, 10], [70, -24], [106, 18], [80, 72], [30, 84], [-2, 50]], 18), fill: 'ok', depth: 0.2 },
]

const node = (c: Vec, i: number): Layer => ({
  parent: 'root',
  a: c,
  p: c,
  s: popScale(lightAt(i), DARK + (NODES.length - 1 - i) * 5),
  shapes: [
    { d: ellipse(c[0], c[1], 17), fill: 'gold', depth: 0.6 },
    { d: ellipse(c[0], c[1], 6), fill: 'white', line: 3 },
  ],
})

const DRAW = (i: number): Track<number> => outAndBack(0, 1, lightAt(i) - ARC_LEN + 2, ARC_LEN, backAt(i), 10)

const globalCdn: Icon = {
  name: 'global-cdn',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 254], shapes: [] },
    { id: 'disc', parent: 'root', shapes: [{ d: ellipse(0, 0, R), fill: 'tint', depth: 1 }] },
    {
      id: 'globe',
      parent: 'root',
      clip: 'disc',
      shapes: [
        ...LAND,
        { d: line([-R, 0], [R, 0]), line: 4 },
        { d: ellipse(0, 0, 56, R), line: 4 },
      ],
    },
    // the dark nodes, and the lit ones over them
    { parent: 'root', shapes: NODES.map(([x, y]): Shape => ({ d: ellipse(x, y, 9), fill: 'grey', line: 4 })) },
    { parent: 'root', shapes: NODES.slice(1).map((b, i): Shape => ({ d: arc(NODES[i], b), line: 9, round: true, trim: DRAW(i + 1) })) },
    ...NODES.map((c, i) => wave('root', c, 34, lightAt(i), -60, -10)),
    ...NODES.map(node),
    glow('root', [-170, -150], 22, popIn(LAST + 6, CLEAR - 8)),
    glow('root', [160, 120], 15, popIn(LAST + 12, CLEAR - 2)),
  ],
}

export default globalCdn
