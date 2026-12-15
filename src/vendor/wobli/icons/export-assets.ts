// Export Assets
import { ellipse, line, pill, poly, rect, star } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale, sheet } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// An artboard holds three icons in their tiles. The export button sinks under a press, and on the release each icon leaves
// its tile as a file, arcing out to the right one after another and landing in a column, tagged by type; a sparkle lands. After
// the hold the files arc back into their tiles, first out first home, and shrink away into them.
const TILES: ReadonlyArray<Vec> = [
  [-104, -78],
  [-104, -4],
  [-104, 70],
]
const LANDS: ReadonlyArray<Vec> = [
  [112, -122],
  [136, 0],
  [112, 122],
]
const KINDS = ['img', 'doc', 'pdf'] as const
const TAGS: ReadonlyArray<Shape['fill']> = ['main', 'gold', 'ok']
const FILE = { w: 76, h: 94 }

const PRESS = 10 // the export button sinks
const LAUNCH = PRESS + 8 // the first icon leaves its tile
const STAGGER = 8
const FLY = 24
const BACK = 112 // the first file starts home
const HOME = 20
const launchAt = (i: number) => LAUNCH + i * STAGGER
const backAt = (i: number) => BACK + i * 6
const LANDED = launchAt(2) + FLY

const ARC_OUT: readonly [Vec, Vec] = [[70, -90], [-60, -50]]
const ARC_HOME: readonly [Vec, Vec] = [[-60, -50], [70, -90]]

// each icon's glyph in its tile
const GLYPHS: ReadonlyArray<(c: Vec) => Shape> = [
  ([x, y]) => ({ d: star(x, y + 2, 20, 0.48, 5, 3), fill: 'gold', depth: 0.3 }),
  ([x, y]) => ({ d: ellipse(x, y, 18), fill: 'main', depth: 0.3 }),
  ([x, y]) => ({ d: poly([[x, y - 20], [x + 20, y + 16], [x - 20, y + 16]], 4), fill: 'ok', depth: 0.3 }),
]

const file = (i: number): Layer => {
  const [from, to] = [TILES[i], LANDS[i]]
  const path: Track<Vec> = [
    [launchAt(i), from, SNAP, ARC_OUT],
    [launchAt(i) + FLY, to, 0],
    [backAt(i), to, SNAP, ARC_HOME],
    [backAt(i) + HOME, from],
  ]
  return {
    parent: 'face',
    a: to,
    p: path,
    s: popScale(launchAt(i), backAt(i) + HOME - 6),
    shapes: sheet(FILE.w, FILE.h, TAGS[i], KINDS[i], to[0], to[1]),
  }
}

const exportAssets: Icon = {
  name: 'export-assets',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [256, 262], s: [94, 94], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -156, 150, 300, 24), fill: 'white', depth: 1 },
        { d: line([-154, -132], [-90, -132]), line: 6, round: true },
        ...TILES.map(([x, y], i): ReadonlyArray<Shape> => [{ d: rect(x - 40, y - 32, 80, 64, 14), fill: 'tint', depth: 0.25 }, GLYPHS[i]([x, y])]).flat(),
      ],
    },
    // the export button sinks under the press
    {
      parent: 'face',
      p: outAndBack<Vec>([0, 0], [-1, 6], PRESS, 5, PRESS + 6, 6),
      shapes: [
        { d: pill(-160, 114, 118, 40), fill: 'main', depth: 0.6 },
        { d: line([-124, 134], [-86, 134]), line: 5, round: true },
        { d: line([-96, 124], [-86, 134], [-96, 144]), line: 5, round: true },
      ],
    },
    ...TILES.map((_, i) => file(i)),
    glow('root', [-200, -190], 20, popIn(LANDED + 2, BACK - 10)),
    glow('root', [220, -130], 15, popIn(LANDED + 8, BACK - 4)),
  ],
}

export default exportAssets
