// Trees Planted
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A sapling grows out of a pot: the stem draws up, two leaves open on it and a round crown fills out at the top. As the
// tree finishes, the counter beside it ticks from 12 to 13 trees planted and bumps. After the hold the tree folds back into
// the pot, top first, and the count goes back to 12.
const X = -70 // the tree's line
const BASE = 0 // where the stem leaves the soil
const TOP = -120 // the top of the stem
const LEAF: Vec = [X, -56] // where the leaves join the stem
const CROWN: Vec = [X, TOP - 50]
const SIGN = { x: 30, y: -60, w: 150, h: 170 }
const DIGIT = { y: SIGN.y + 78, w: 36, h: 64 }

const GROW = 10 // the stem draws up
const GROW_LEN = 22
const LEAVES = GROW + 14
const FULL = GROW + GROW_LEN + 2 // the crown fills out
const COUNT = FULL + 10 // the counter ticks
const FOLD = 136 // the crown goes, then the leaves, then the stem
const STEM_BACK = FOLD + 10

const digitAt = (n: number, x: number) => numeral(n, x, DIGIT.y, DIGIT.w, DIGIT.h)
const ONES_X = SIGN.x + SIGN.w / 2 + 8
const ONES: Track<string> = [
  [COUNT - 3, digitAt(2, ONES_X), SOFT],
  [COUNT + 3, digitAt(3, ONES_X), 0],
  [FOLD + 4, digitAt(3, ONES_X), IN],
  [FOLD + 10, digitAt(2, ONES_X)],
] as ReadonlyArray<Key<string>>

const leaf = (side: 1 | -1): Shape => ({
  d: poly([LEAF, [LEAF[0] + side * 30, LEAF[1] - 34], [LEAF[0] + side * 66, LEAF[1] - 24], [LEAF[0] + side * 40, LEAF[1] + 6]], [2, 22, 10, 22]),
  fill: 'ok',
  depth: 0.4,
})

const grown = (c: Vec, t: number, back: number, shapes: ReadonlyArray<Shape>): Layer => ({ parent: 'face', a: c, p: c, s: popScale(t, back), shapes })

const treesPlanted: Icon = {
  name: 'trees-planted',
  frames: 180,
  still: COUNT + 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 286], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the counter: a tree on top, the count below
    {
      parent: 'face',
      a: [SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h],
      p: [SIGN.x + SIGN.w / 2, SIGN.y + SIGN.h],
      s: outAndBack<Vec>([100, 100], [108, 108], COUNT, 5, COUNT + 6, 8),
      shapes: [
        { d: rect(SIGN.x, SIGN.y, SIGN.w, SIGN.h, 26), fill: 'white', depth: 1 },
        { d: line([SIGN.x + SIGN.w / 2, SIGN.y + 60], [SIGN.x + SIGN.w / 2, SIGN.y + 44]), line: 5, round: true },
        { d: ellipse(SIGN.x + SIGN.w / 2, SIGN.y + 32, 18), fill: 'ok', depth: 0.3 },
        { d: digitAt(1, SIGN.x + SIGN.w / 2 - DIGIT.w - 8), line: 8 },
        { d: ONES, line: 8 },
      ],
    },
    // the tree: the stem draws up, the leaves open, the crown fills out; each goes back in reverse
    {
      parent: 'face',
      shapes: [{ d: line([X, BASE], [X, TOP]), line: 10, round: true, trim: outAndBack(0, 1, GROW, GROW_LEN, STEM_BACK, 18) }],
    },
    grown(LEAF, LEAVES, FOLD + 4, [leaf(-1), leaf(1)]),
    grown([X, TOP], FULL, FOLD, [
      { d: ellipse(CROWN[0], CROWN[1], 62), fill: 'ok', depth: 0.6 },
      { d: ellipse(CROWN[0] - 20, CROWN[1] - 18, 16), fill: 'white', line: 3 },
    ]),
    // the pot, over the stem's foot
    {
      parent: 'face',
      shapes: [
        { d: poly([[X - 58, 14], [X + 58, 14], [X + 44, 110], [X - 44, 110]], [4, 4, 14, 14]), fill: 'main', depth: 1 },
        { d: pill(X - 68, -6, 136, 26), fill: 'main', depth: 0.6 },
      ],
    },
    glow('root', [180, -190], 22, popIn(COUNT + 2, FOLD - 10)),
    glow('root', [-206, -40], 15, popIn(COUNT + 8, FOLD - 6)),
  ],
}

export default treesPlanted
