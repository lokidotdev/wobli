// Ticket Transfer
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, checkBadge, facePoint, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// Two phones lie side by side, a ticket on the first one's screen. The ticket lifts off and flies over in an arc to the
// second phone, which buzzes as it lands, and a check pops on. After the hold the check goes and the ticket flies back the
// way it came, ready to be sent again.
const FROM_AT: Vec = [-120, 40] // each phone's centre, on the face
const TO_AT: Vec = [120, -40]
const TICKET = { w: 120, h: 70 }

const FLY = 12 // the ticket lifts off
const LEN = 32
const LAND = FLY + LEN
const BACK = 134 // it flies back
const ARC = -110 // how high the flight rises at its middle

const FROM = facePoint(...FROM_AT)
const TO = facePoint(...TO_AT)
const ACROSS = outAndBack<Vec>([0, 0], [TO[0] - FROM[0], TO[1] - FROM[1]], FLY, LEN, BACK, LEN)
const UP: Track<Vec> = [
  [FLY, [0, 0], SOFT], [FLY + LEN / 2, [0, ARC], IN], [LAND, [0, 0], 0],
  [BACK, [0, 0], SOFT], [BACK + LEN / 2, [0, ARC], IN], [BACK + LEN, [0, 0]],
]

const ticket = (): ReadonlyArray<Shape> => {
  const [x, y] = [-TICKET.w / 2, -TICKET.h / 2]
  return [
    { d: rect(x, y, TICKET.w, TICKET.h, 10), fill: 'gold', depth: 0.5 },
    { d: line([x + 80, y + 8], [x + 80, y + TICKET.h - 8]), line: 3 },
    ...[y, y + TICKET.h].map((cy): Shape => ({ d: ellipse(x + 80, cy, 8), fill: 'white', line: 3 })),
    { d: line([x + 14, y + 24], [x + 62, y + 24]), line: 5, round: true },
    { d: line([x + 14, y + 44], [x + 48, y + 44]), line: 4, round: true },
  ]
}

const ticketTransfer: Icon = {
  name: 'ticket-transfer',
  frames: 180,
  still: LAND + 40,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 270], s: [100, 100], shapes: [] },
    { parent: 'root', tilt: FACE, p: FROM, s: [70, 70], shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }] },
    { id: 'to', parent: 'root', tilt: FACE, p: TO, s: [70, 70], m: buzz(LAND, 3), shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }] },
    // the ticket: lies on the first screen, flies over to the second
    { parent: 'root', tilt: FACE, p: FROM, s: [86, 86], m: [{ p: ACROSS }, { p: UP }], shapes: ticket() },
    { parent: 'to', a: [44, 60], p: [44, 60], s: popScale(LAND + 4, BACK - 8), shapes: checkBadge([44, 60], 30, 0.5) },
    glow('root', [190, -190], 22, popIn(LAND + 4, BACK - 10)),
    glow('root', [-200, -90], 15, popIn(LAND + 10, BACK - 6)),
  ],
}

export default ticketTransfer
