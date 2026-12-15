// Shipping Label
import { rect } from '../engine.ts'
import { EASY, IN, SOFT, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A label printer beside a parcel. A shipping label prints up out of the printer's slot, then peels off, swings across and
// presses onto the side of the parcel, which takes the hit, with a sparkle. After the hold the label pops off the parcel and
// the printer waits for the next one.
const SLOT: Vec = [-104, -26] // the printer's slot, on its top edge
const LABEL = { w: 104, h: 96 }
const PRINT = 8 // the label starts out of the slot
const PRINT_LEN = 22
const PEEL = PRINT + PRINT_LEN + 4 // it lifts off and swings over
const PEEL_LEN = 18
const STUCK = PEEL + PEEL_LEN // it presses onto the parcel
const CLEAR = 136
const ON_BOX: Vec = [92, 70] // where the label's bottom middle sits on the parcel

const label = (): ReadonlyArray<Shape> => {
  const [x, y] = [SLOT[0] - LABEL.w / 2, SLOT[1] - LABEL.h]
  return [
    { d: rect(x, y, LABEL.w, LABEL.h, 8), fill: 'white', depth: 0.2 },
    { d: rect(x + 12, y + 12, 40, 10, 3), fill: 'ink', line: false },
    { d: rect(x + 12, y + 28, 62, 6, 3), fill: 'ink', line: false },
    ...[0, 6, 10, 18, 22, 30, 36, 40, 48, 54, 60, 66, 72].map((dx): Shape => ({ d: rect(x + 14 + dx, y + 46, dx % 3 ? 2 : 4, 34, 1), fill: 'ink', line: false })),
  ]
}

const SIZE: Track<Vec> = [[PRINT, [100, 0], SOFT], [PRINT + PRINT_LEN, [100, 100], 0], ...(twinkle(CLEAR, true).s ?? [])]
const MOVE: Track<Vec> = [[PEEL, SLOT, EASY], [STUCK, ON_BOX]]
const TURN: Track<number> = [[PEEL, 0, EASY], [PEEL + PEEL_LEN / 2, -14, IN], [STUCK, 0]]

const shippingLabel: Icon = {
  name: 'shipping-label',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 262], s: [96, 96], shapes: [] },
    { id: 'scene', parent: 'root', tilt: FACE, shapes: [] },
    {
      parent: 'scene',
      a: [92, 150],
      p: [92, 150],
      m: hit(STUCK, [3, 4], 0.5),
      shapes: [
        { d: rect(-10, -60, 204, 210, 18), fill: 'gold', depth: 1 },
        { d: rect(78, -60, 30, 92, 4), fill: 'paper', depth: 0.1 },
      ],
    },
    // the label: grows up out of the slot from its bottom edge, then swings across onto the parcel
    { parent: 'scene', a: SLOT, p: MOVE, r: TURN, s: SIZE, ip: PRINT, shapes: label() },
    {
      parent: 'scene',
      shapes: [
        { d: rect(-190, -26, 172, 120, 22), fill: 'deep', depth: 1 },
        { d: rect(SLOT[0] - 62, SLOT[1] - 5, 124, 10, 5), fill: 'ink', line: false },
        { d: rect(-166, 30, 60, 34, 10), fill: 'tint', depth: 0.2 },
      ],
    },
    glow('root', [190, -190], 22, popIn(STUCK + 4, CLEAR - 8)),
    glow('root', [-210, -130], 15, popIn(STUCK + 10, CLEAR - 2)),
  ],
}

export default shippingLabel
