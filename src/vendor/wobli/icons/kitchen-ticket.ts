// Kitchen Ticket
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { OUT, SOFT, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A ticket printer stands under the kitchen rail, where one order already hangs. A new ticket feeds up out of the printer's
// slot; once it is out it is snatched up along an arc and clipped to the rail, which takes the hit, and the ticket swings on its
// clip and settles. After the hold the new ticket shrinks away off the rail, ready to print again.
const SLOT: Vec = [20, 40] // the printer's paper slot, on the face
const TICKET = { w: 76, h: 118 }
const PRINT = 8 // the ticket starts feeding out
const PRINT_LEN = 30
const OUT_OF: Vec = [SLOT[0], SLOT[1] - TICKET.h / 2 - 6] // the ticket's middle once it is fully out
const LIFT = PRINT + PRINT_LEN + 6 // it is snatched up
const FLY = 22
const CLIPPED = LIFT + FLY // it lands on the rail
const RAIL_Y = -150
const HUNG: Vec = [50, RAIL_Y + TICKET.h / 2 + 6] // its middle when it hangs from the rail
const GONE = 136 // it shrinks away

// the ticket rides up out of the slot, then flies to the rail, all speed up front
// keyed by the ticket's middle, moved up to its clip, which is the point it hangs from
const PATH: Track<Vec> = (
  [
    [PRINT, [SLOT[0], SLOT[1] + TICKET.h / 2 - 4], SOFT],
    [PRINT + PRINT_LEN, OUT_OF, 0],
    [LIFT, OUT_OF, OUT, [[-20, -70], [20, -10]]],
    [CLIPPED, HUNG],
  ] as Track<Vec>
).map(([t, [x, y], e, bend]) => [t, [x, y - TICKET.h / 2], e, bend] as const)

// an order ticket centred on 0 0: paper, a coloured header, a few item lines, a torn bottom edge, and its clip
const ticket = (head: Shape['fill']): ReadonlyArray<Shape> => {
  const [x, y, w, h] = [-TICKET.w / 2, -TICKET.h / 2, TICKET.w, TICKET.h]
  const n = 5
  const teeth = Array.from({ length: n * 2 + 1 }, (_, i): Vec => [x + w - (i * w) / (n * 2), y + h - (i % 2 ? 0 : 7)])
  return [
    { d: poly([[x, y], [x + w, y], ...teeth], 0), fill: 'white', depth: 0.3 },
    { d: rect(x + 10, y + 14, w - 20, 18, 4), fill: head },
    { d: line([x + 12, y + 48], [x + w - 14, y + 48]), line: 4 },
    { d: line([x + 12, y + 66], [x + w - 26, y + 66]), line: 4 },
    { d: line([x + 12, y + 84], [x + w - 20, y + 84]), line: 4 },
    { d: rect(-14, y - 10, 28, 20, 5), fill: 'grey', depth: 0.5 },
  ]
}

const fresh: Layer = {
  parent: 'face',
  a: [0, -TICKET.h / 2], // hangs from its clip
  p: PATH,
  r: [[LIFT, 0, OUT], [CLIPPED, 14, 0], ...springTurn(0, CLIPPED, 0.6, 14)],
  s: popScale(PRINT - 6, GONE),
  shapes: ticket('hot'),
}

const kitchenTicket: Icon = {
  name: 'kitchen-ticket',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 276], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the rail: a bar on two brackets, and the order already hanging from it
    {
      id: 'rail',
      parent: 'face',
      m: hit(CLIPPED, [0, 6], 0.6),
      shapes: [
        ...[-150, 150].map((x): Shape => ({ d: rect(x - 9, RAIL_Y - 30, 18, 34, 4), fill: 'grey', depth: 0.6 })),
        { d: pill(-170, RAIL_Y - 10, 340, 20), fill: 'white', depth: 0.8 },
      ],
    },
    { parent: 'rail', p: [-90, HUNG[1]], shapes: ticket('ok') },
    // the new ticket sits behind the printer, so it feeds up out of the slot
    fresh,
    {
      parent: 'face',
      shapes: [
        { d: rect(SLOT[0] - 74, SLOT[1] - 8, 148, 120, 22), fill: 'deep', depth: 1 },
        { d: line([SLOT[0] - 44, SLOT[1]], [SLOT[0] + 44, SLOT[1]]), line: 6 },
        { d: ellipse(SLOT[0] - 48, SLOT[1] + 88, 9), fill: 'ok', depth: 0.3 },
        { d: line([SLOT[0] - 26, SLOT[1] + 88], [SLOT[0] + 50, SLOT[1] + 88]), line: 4 },
      ],
    },
    glow('root', [190, -170], 22, popIn(CLIPPED + 4, GONE - 6)),
    glow('root', [-190, 20], 15, popIn(CLIPPED + 10, GONE)),
  ],
}

export default kitchenTicket
