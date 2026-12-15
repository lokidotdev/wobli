// Notary Stamp
import { ellipse, line, poly, rect, rosette, star } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PAGE, facePoint, glow, hit, page, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A signed page stands under a raised stamp. The stamp comes down faster and faster and strikes the corner beside the
// signature; the page takes the hit on the same frame. As the stamp lifts off on the mirror of the way it came, a gold seal
// with its ribbons is left where it struck, and a sparkle lands. After the hold the seal pops away.
const SEAL: Vec = [56, 82] // the seal's centre on the page
const FOOT = facePoint(...SEAL) // where the stamp's base meets the page
const RAISED: Vec = [FOOT[0] + 70, FOOT[1] - 120]

const DOWN = 18 // the stamp starts down
const STRIKE = DOWN + 16 // it strikes: the page takes the hit, the seal is left
const LIFT = STRIKE + 8 // it lifts off
const LIFTED = LIFT + 20
const CLEAR = 140 // the seal pops away

const STAMP: Track<Vec> = [[DOWN, RAISED, IN], [STRIKE, FOOT, 0], [LIFT, FOOT, SOFT], [LIFTED, RAISED]]
const TIP: Track<number> = [[DOWN, 14, IN], [STRIKE, 0, 0], [LIFT, 0, SOFT], [LIFTED, 14]]

const ROWS: ReadonlyArray<readonly [number, number]> = [
  [-80, 170],
  [-46, 150],
  [-12, 176],
  [22, 110],
] // each text line's y and length
const LEFT = PAGE.x + 26

// the seal: ribbon tails behind a gold rosette, an inner ring and a star
const SEAL_SHAPES: ReadonlyArray<Shape> = [
  ...[-1, 1].map((s): Shape => ({
    d: poly([[SEAL[0] + s * 8, SEAL[1] + 10], [SEAL[0] + s * 34, SEAL[1] + 66], [SEAL[0] + s * 20, SEAL[1] + 58], [SEAL[0] + s * 12, SEAL[1] + 72], [SEAL[0] - s * 8, SEAL[1] + 16]], 3),
    fill: 'main',
    depth: 0.4,
  })),
  { d: rosette(SEAL[0], SEAL[1], 46, 10, 0.5), fill: 'gold', depth: 0.6 },
  { d: ellipse(SEAL[0], SEAL[1], 28) },
  { d: star(SEAL[0], SEAL[1] + 1, 14, 0.46, 5, 2), fill: 'ink', line: false },
]

// the stamp, standing on its base at 0 0: base, neck and knob
const STAMP_SHAPES: ReadonlyArray<Shape> = [
  { d: rect(-48, -26, 96, 26, 8), fill: 'deep', depth: 0.8 },
  { d: rect(-15, -78, 30, 54, 8), fill: 'grey', depth: 0.6 },
  { d: ellipse(0, -100, 30), fill: 'main', depth: 0.8 },
]

const notaryStamp: Icon = {
  name: 'notary-stamp',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [238, 282], s: [96, 96], shapes: [] },
    { id: 'doc', parent: 'root', m: hit(STRIKE, [1, 6], 0.6), shapes: [] },
    {
      id: 'face',
      parent: 'doc',
      tilt: FACE,
      shapes: [
        ...page(),
        { d: line([LEFT, PAGE.y + 36], [LEFT + 96, PAGE.y + 36]), line: 10, round: true },
        ...ROWS.map(([y, w]): Shape => ({ d: line([LEFT, y], [LEFT + w, y]), line: 5, round: true })),
        // the signature on its line
        { d: line([LEFT, 108], [LEFT + 84, 108]), line: 4 },
        { d: line([LEFT + 4, 96], [LEFT + 18, 78], [LEFT + 24, 98], [LEFT + 40, 76], [LEFT + 46, 96], [LEFT + 70, 86]), line: 4, round: true },
      ],
    },
    { parent: 'face', a: SEAL, p: SEAL, s: popScale(STRIKE, CLEAR), shapes: SEAL_SHAPES },
    // the stamp comes down onto the page and lifts off the same way
    { parent: 'root', p: STAMP, r: TIP, shapes: STAMP_SHAPES },
    glow('root', [-200, -150], 22, popIn(LIFTED - 6, CLEAR - 10)),
    glow('root', [180, 120], 15, popIn(LIFTED, CLEAR - 4)),
  ],
}

export default notaryStamp
