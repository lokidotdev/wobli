// Ticket Resolved
import { line, poly, rect } from '../engine.ts'
import { IN, SNAP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A support board with an Open column and a Done column, one ticket in Open. A stamp comes down on it on an ease in, the ticket
// takes the hit, and as the stamp lifts away a green resolved seal is left on the ticket; then the ticket slides across into
// Done, with a sparkle. After the hold it slides back, the seal comes off, and the loop closes.
const COL_X = [-140, 8] // each column's left edge
const COL = { w: 132, top: -110, h: 250 }
const CARD = { w: 112, h: 84 }
const CARD_MID: Vec = [COL_X[0] + COL.w / 2, -20] // the ticket's middle in the Open column
const ACROSS: Vec = [COL_X[1] - COL_X[0], 0]
const STAMP_DOWN = 10 // the stamp starts down
const STAMP_LEN = 14
const HIT = STAMP_DOWN + STAMP_LEN // it lands: the ticket takes it, the seal appears
const LIFT = HIT + 6
const MOVE = LIFT + 18 // the ticket slides to Done
const MOVE_LEN = 24
const BACK = 136 // it slides back
const UNSEAL = BACK + 10 // the seal comes off as the ticket slides home
const ABOVE: Vec = [0, -150] // where the stamp waits, above the ticket
const SEAL: Vec = [CARD_MID[0] + 30, CARD_MID[1] + 18] // where the stamp comes down and leaves its seal
const over = ([x, y]: Vec): Vec => [SEAL[0] + x, SEAL[1] + y]
const STAMP_P: Track<Vec> = [[STAMP_DOWN, over(ABOVE), IN], [HIT, SEAL, 0], [LIFT, SEAL, SOFT], [LIFT + 16, over(ABOVE)]]
const SLIDE: Track<Vec> = [[MOVE, [0, 0], SNAP], [MOVE + MOVE_LEN, ACROSS, 0], [BACK, ACROSS, SNAP], [BACK + MOVE_LEN, [0, 0]]]

const card = (): ReadonlyArray<Shape> => {
  const [x, y] = [CARD_MID[0] - CARD.w / 2, CARD_MID[1] - CARD.h / 2]
  return [
    { d: rect(x, y, CARD.w, CARD.h, 12), fill: 'white', depth: 0.6 },
    { d: poly([[x, y], [x + 12, y], [x + 12, y + CARD.h], [x, y + CARD.h]], [12, 0, 0, 12]), fill: 'hot', line: 4 },
    { d: line([x + 26, y + 24], [x + 92, y + 24]), line: 5 },
    { d: line([x + 26, y + 44], [x + 70, y + 44]), line: 4 },
  ]
}

// the stamp: a handle on a neck over a green base, drawn with its foot at 0 0
const stamp = (): ReadonlyArray<Shape> => [
  { d: rect(-24, -110, 48, 42, 20), fill: 'deep', depth: 0.8 },
  { d: rect(-10, -72, 20, 34, 4), fill: 'deep', depth: 0.6 },
  { d: rect(-46, -40, 92, 30, 8), fill: 'grey', depth: 0.8 },
  { d: rect(-42, -12, 84, 12, 3), fill: 'ok', depth: 0.4 },
]

const ticketResolved: Icon = {
  name: 'ticket-resolved',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 270], s: [100, 100], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-160, -150, 320, 310, 26), fill: 'white', depth: 1 },
        ...COL_X.map((x): Shape => ({ d: rect(x, COL.top, COL.w, COL.h, 16), fill: 'paper', depth: 0.2 })),
        ...COL_X.map((x, i): Shape => ({ d: line([x + 14, -130], [x + (i ? 70 : 60), -130]), line: 6, round: true })),
        { d: rect(COL_X[1] + 10, 60, CARD.w, CARD.h - 20, 12), fill: 'white', depth: 0.4 },
      ],
    },
    {
      id: 'ticket',
      parent: 'board',
      p: SLIDE,
      m: hit(HIT, [0, 6], 0.5),
      shapes: card(),
    },
    { parent: 'ticket', a: SEAL, p: SEAL, m: popIn(HIT, UNSEAL), shapes: checkBadge(SEAL, 20, 0.4) },
    { parent: 'board', p: STAMP_P, ip: STAMP_DOWN - 6, op: LIFT + 20, s: [[STAMP_DOWN - 6, [0, 0], SOFT], [STAMP_DOWN, [100, 100], 0], [LIFT + 12, [100, 100], IN], [LIFT + 18, [0, 0]]], a: [0, 0], shapes: stamp() },
    glow('root', [170, -190], 22, popIn(MOVE + MOVE_LEN, BACK - 6)),
    glow('root', [-200, -100], 15, popIn(MOVE + MOVE_LEN + 6, BACK)),
  ],
}

export default ticketResolved
