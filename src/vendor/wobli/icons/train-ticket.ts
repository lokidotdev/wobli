// Train Ticket
import { ellipse, line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A ticket machine lies on the table. On its screen a train slides in along the track and pulls up in the middle; the
// machine takes the stop and a ticket prints out of the slot below, sliding down until it hangs over the edge with a
// check on it. After the hold the ticket draws back in and the train pulls away off the right of the screen.
const BODY = { x: -150, y: -176, w: 300, h: 290 }
const SCREEN = { x: -120, y: -148, w: 240, h: 116 }
const RAIL_Y = SCREEN.y + SCREEN.h - 26
const SLOT_Y = 12
const TICKET = { w: 168, h: 150 }
const PRINTED = 168 // how far the ticket slides out

const ARRIVE = 10 // the train sets off from off screen left
const STOPPED = ARRIVE + 34
const PRINT = STOPPED + 4 // the ticket starts out of the slot
const PRINT_LEN = 34
const TAKE = 128 // the ticket draws back in
const TAKE_LEN = 22
const LEAVE = TAKE + TAKE_LEN // the train pulls away

const TRAIN_X: Track<Vec> = [[ARRIVE, [-250, 0], SOFT], [STOPPED, [0, 0], 0], [LEAVE, [0, 0], IN], [LEAVE + 26, [250, 0]]]

const train = (): ReadonlyArray<Shape> => [
  { d: rect(-62, RAIL_Y - 56, 124, 50, 14), fill: 'main', depth: 0.4 },
  { d: rect(-48, RAIL_Y - 46, 30, 20, 5), fill: 'white', line: 4 },
  { d: rect(-10, RAIL_Y - 46, 30, 20, 5), fill: 'white', line: 4 },
  { d: rect(30, RAIL_Y - 46, 22, 20, 5), fill: 'gold', line: 4 },
  ...[-36, 36].map((x): Shape => ({ d: ellipse(x, RAIL_Y - 4, 8), fill: 'deep', line: 4 })),
]

const T = { x: -TICKET.w / 2, y: SLOT_Y - TICKET.h }

const trainTicket: Icon = {
  name: 'train-ticket',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 236], s: [94, 94], shapes: [] },
    {
      id: 'body',
      parent: 'root',
      tilt: FACE,
      m: hit(STOPPED, [0, 4], 0.5),
      shapes: [
        { d: rect(BODY.x, BODY.y, BODY.w, BODY.h, 30), fill: 'deep', depth: 1 },
        { d: rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 16), fill: 'tint', depth: 0.2 },
        { d: line([SCREEN.x, RAIL_Y + 6], [SCREEN.x + SCREEN.w, RAIL_Y + 6]), line: 4 },
        { d: pill(-TICKET.w / 2 - 18, SLOT_Y - 9, TICKET.w + 36, 18), fill: 'ink', line: false },
        ...[-60, 0, 60].map((x): Shape => ({ d: ellipse(x, 74, 16), fill: x ? 'white' : 'gold', depth: 0.5 })),
      ],
    },
    { id: 'screen', parent: 'body', shapes: [{ d: rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 16), line: false }] },
    { parent: 'body', clip: 'screen', p: TRAIN_X, shapes: train() },
    { parent: 'body', shapes: [{ d: rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 16) }] },
    // only what has come out of the slot shows
    { id: 'out', parent: 'body', shapes: [{ d: rect(-TICKET.w, SLOT_Y, TICKET.w * 2, 400), line: false }] },
    {
      id: 'ticket',
      parent: 'body',
      clip: 'out',
      p: outAndBack<Vec>([0, 0], [0, PRINTED], PRINT, PRINT_LEN, TAKE, TAKE_LEN),
      shapes: [
        { d: rect(T.x, T.y, TICKET.w, TICKET.h, 12), fill: 'white', depth: 0.3 },
        { d: rect(T.x, T.y + TICKET.h - 40, TICKET.w, 40, 0), fill: 'main', line: 4 },
        { d: line([T.x + 18, T.y + 30], [T.x + 120, T.y + 30]), round: true },
        { d: line([T.x + 18, T.y + 54], [T.x + 84, T.y + 54]), line: 4, round: true },
        ...[0, 1, 2, 3, 4, 5].map((i): Shape => ({ d: line([T.x + 18 + i * 9, T.y + 76], [T.x + 18 + i * 9, T.y + 98]), line: i % 2 ? 3 : 5 })),
      ],
    },
    { parent: 'ticket', a: [T.x + TICKET.w - 36, T.y + 66], p: [T.x + TICKET.w - 36, T.y + 66], s: popScale(PRINT + PRINT_LEN - 4, TAKE - 10), shapes: checkBadge([T.x + TICKET.w - 36, T.y + 66], 22, 0.4) },
    // the slot's lip, over the ticket's top edge
    { parent: 'body', shapes: [{ d: pill(-TICKET.w / 2 - 18, SLOT_Y - 9, TICKET.w + 36, 9), fill: 'deep', line: false }] },
    glow('root', [178, -180], 24, popIn(PRINT + PRINT_LEN, TAKE - 12)),
    glow('root', [-190, 60], 15, popIn(PRINT + PRINT_LEN + 6, TAKE - 6)),
  ],
}

export default trainTicket
