// Listing Tag
import { ellipse, line, pill, rect } from '../engine.ts'
import { springTurn } from '../motions.ts'
import { EXT, FACE, LINE, PRICE_TAG, glow, house, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// The house stands with an empty hook under its eave. A price tag grows out of the hook already swinging and the spring
// settles it; at the far end of its first swing a NEW banner pops onto the roof, a beat ahead of the sparkles. After the hold
// the banner pops away, then the tag shrinks back into the hook.
const W = 180 // the house's width
const HOOK: Vec = [116, -134] // under the right eave; the tag swings about it
const TAG_K = 0.56 // the shared tag is 160 wide, hung at this scale
const BANNER: Vec = [-52, -196]

const HANG = 10 // the tag grows out of the hook, swinging
const PEAK = 24 // the far end of its first swing: the banner pops
const CLEAR = 140 // the banner pops away
const TAG_OUT = CLEAR + 8 // then the tag shrinks into the hook
const SWING: Track<number> = springTurn(0, HANG, 0.85, 26)

// the word NEW as three ink strokes, each letter w by h from x y
const letters = (x: number, y: number, w: number, h: number, gap: number): ReadonlyArray<string> => {
  const [n, e, v] = [x, x + w + gap, x + (w + gap) * 2]
  return [
    line([n, y + h], [n, y], [n + w, y + h], [n + w, y]),
    line([e + w, y], [e, y], [e, y + h], [e + w, y + h]),
    line([e, y + h / 2], [e + w * 0.8, y + h / 2]),
    line([v, y], [v + w * 0.25, y + h], [v + w * 0.5, y + h * 0.4], [v + w * 0.75, y + h], [v + w, y]),
  ]
}

const windows = (): ReadonlyArray<Shape> =>
  [-1, 1].map((s): Shape => ({ d: rect(s * 60 - 15, -98, 30, 30, 5), fill: 'tint', depth: 0.3 }))

const tag: Layer = {
  id: 'tag',
  parent: 'face',
  a: HOOK,
  p: HOOK,
  r: SWING,
  s: popScale(HANG, TAG_OUT),
  shapes: [],
}
const TAG_SHAPES: ReadonlyArray<Shape> = [
  { d: line([0, 0], [0, 84]), line: 6, round: true },
  { d: PRICE_TAG, fill: 'gold', depth: 1 },
  { d: ellipse(0, 84, 16), fill: 'white', depth: 0.3 },
  { d: ellipse(0, 84, 6), fill: 'ink', line: false },
  { d: rect(-50, 140, 100, 112, 14), fill: 'white', depth: 0.3 },
  { d: line([-28, 176], [28, 176]), line: 12, round: true },
  { d: line([-28, 216], [10, 216]), line: 8, round: true },
]

const listingTag: Icon = {
  name: 'listing-tag',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [246, 334], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'face', shapes: [{ d: pill(-140, -8, 280, 26), fill: 'ok', depth: 0.5 }] },
    { parent: 'face', shapes: [...house(W, 1), ...windows(), { d: ellipse(18, -44, 4), fill: 'white', line: false }] },
    // the hook under the eave: an arm out of the wall and its ring
    { parent: 'face', shapes: [{ d: rect(84, -140, 40, 10, 4), fill: 'grey', depth: 0.4 }, { d: ellipse(HOOK[0], HOOK[1] + 2, 6), fill: 'grey', line: 4 }] },
    tag,
    { parent: 'tag', a: [0, 0], p: HOOK, s: [TAG_K * 100, TAG_K * 100], shapes: TAG_SHAPES },
    // the banner pops onto the roof on the swing's far end, a little rocked back
    {
      parent: 'face',
      a: BANNER,
      p: BANNER,
      r: -8,
      s: popScale(PEAK, CLEAR),
      shapes: [
        { d: pill(BANNER[0] - 52, BANNER[1] - 22, 104, 44), fill: 'hot', depth: 0.6 },
        ...letters(BANNER[0] - 37, BANNER[1] - 10, 18, 20, 8).map((d): Shape => ({ d, line: 5 })),
      ],
    },
    glow('root', [-178, -176], 22, popIn(PEAK + 6, CLEAR - 8)),
    glow('root', [10, -232], 15, popIn(PEAK + 12, CLEAR - 2)),
  ],
}

export default listingTag
