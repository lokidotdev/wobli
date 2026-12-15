// Ticket Created
import { line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, numeral, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A support ticket grows up out of its dispenser's slot and the dispenser takes the push. Its number prints in, a hash and three
// digits one after another, then a NEW tag pops onto its corner with a sparkle. After the hold the number and the tag go, and the
// ticket folds back down into the dispenser.
const SLOT_Y = 40 // the dispenser's top edge on the face
const TICKET = { w: 220, h: 150 }
const RISE = 8 // the ticket starts rising
const RISE_LEN = 20
const OUT = RISE + RISE_LEN
const PRINT = OUT + 4 // the first character of the number
const PRINT_GAP = 6
const ID = [4, 2, 7]
const TAG = PRINT + PRINT_GAP * (ID.length + 1) + 2 // the NEW tag pops on
const CLEAR = 126 // the number and tag go
const SINK = 142 // the ticket sinks back
const SINK_LEN = 18
// the ticket grows up out of the slot from its bottom edge, and folds back down into it
const TICKET_S: Track<Vec> = [[RISE, [100, 0], SOFT], [OUT, [100, 100], 0], [SINK, [100, 100], IN], [SINK + SINK_LEN, [100, 0]]]

const TOP = SLOT_Y - TICKET.h + 8 // the raised ticket's top edge
// the ticket: notched at both sides like a stub, a perforation, a header line
const ticket = (): ReadonlyArray<Shape> => {
  const [x, y, w, h] = [-TICKET.w / 2, TOP, TICKET.w, TICKET.h]
  const n = 16
  return [
    {
      d: `M${x} ${y + 14}Q${x} ${y} ${x + 14} ${y}L${x + w - 14} ${y}Q${x + w} ${y} ${x + w} ${y + 14}L${x + w} ${y + 46}A${n} ${n} 0 0 0 ${x + w} ${y + 46 + n * 2}L${x + w} ${y + h}L${x} ${y + h}L${x} ${y + 46 + n * 2}A${n} ${n} 0 0 0 ${x} ${y + 46}Z`,
      fill: 'white',
      depth: 0.6,
    },
    ...Array.from({ length: 8 }, (_, i): Shape => ({ d: line([x + 26 + i * 22, y + 46 + n], [x + 36 + i * 22, y + 46 + n]), line: 4 })),
    { d: line([x + 22, y + 26], [x + 110, y + 26]), line: 6, round: true },
  ]
}

// one character of the number: a hash or a digit, centred on its slot
const CHAR_Y = TOP + 90
const CHAR = { w: 22, h: 36, gap: 36, x: -66 }
const hashMark = (x: number): string => `${line([x + 6, CHAR_Y], [x + 2, CHAR_Y + CHAR.h])}${line([x + 18, CHAR_Y], [x + 14, CHAR_Y + CHAR.h])}${line([x - 2, CHAR_Y + 12], [x + 24, CHAR_Y + 12])}${line([x - 4, CHAR_Y + 24], [x + 22, CHAR_Y + 24])}`
const char = (i: number): Layer => {
  const x = CHAR.x + i * CHAR.gap
  const mid: Vec = [x + CHAR.w / 2, CHAR_Y + CHAR.h / 2]
  return {
    parent: 'ticket',
    a: mid,
    p: mid,
    m: popIn(PRINT + i * PRINT_GAP, CLEAR + (ID.length - i) * 3),
    shapes: [{ d: i ? numeral(ID[i - 1], x, CHAR_Y, CHAR.w, CHAR.h) : hashMark(x), line: 7 }],
  }
}

const TAG_AT: Vec = [TICKET.w / 2 - 44, TOP + 26]

const ticketCreated: Icon = {
  name: 'ticket-created',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 290], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, m: hit(OUT, [0, 6], 0.5), shapes: [] },
    { parent: 'face', shapes: [{ d: rect(-122, SLOT_Y - 8, 244, 20, 6), fill: 'ink', line: false }] }, // the dark slot
    { id: 'ticket', parent: 'face', a: [0, SLOT_Y], p: [0, SLOT_Y], s: TICKET_S, ip: RISE, op: SINK + SINK_LEN, shapes: ticket() },
    ...Array.from({ length: ID.length + 1 }, (_, i) => char(i)),
    { parent: 'ticket', a: TAG_AT, p: TAG_AT, m: popIn(TAG, CLEAR), shapes: [{ d: pill(TAG_AT[0] - 34, TAG_AT[1] - 16, 68, 32), fill: 'gold', depth: 0.5 }, { d: line([TAG_AT[0] - 16, TAG_AT[1]], [TAG_AT[0] + 16, TAG_AT[1]]), line: 5 }] },
    // the dispenser, in front, so the ticket rises out of it
    {
      parent: 'face',
      shapes: [
        { d: rect(-150, SLOT_Y, 300, 110, 22), fill: 'deep', depth: 1 },
        { d: rect(-130, SLOT_Y - 4, 260, 16, 6), fill: 'grey', depth: 0.3 },
        { d: pill(-40, SLOT_Y + 62, 80, 20), fill: 'main', depth: 0.3 },
      ],
    },
    glow('root', [170, -190], 22, popIn(TAG + 2, CLEAR - 8)),
    glow('root', [-200, -110], 15, popIn(TAG + 8, CLEAR - 2)),
  ],
}

export default ticketCreated
