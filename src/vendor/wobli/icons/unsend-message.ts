// Unsend Message
import { arc, ellipse, line, pill, rect } from '../engine.ts'
import { OUT } from '../motions.ts'
import { EXT, FACE, LINE, bubble, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A chat card ends on a sent message. An undo chip pops up beside it and sinks under the tap; the message shrinks into its
// own middle and, on the frame it is gone, puffs out as a ring of dust that drifts apart and shrinks away. After a hold
// the message grows back into its place.
const CARD = { x: -146, y: -176, w: 292, h: 352 }
const MSG = { x: -36, y: 22, w: 168, h: 66 }
const MID: Vec = [MSG.x + MSG.w / 2, MSG.y + MSG.h / 2]
const CHIP: Vec = [-92, 50] // the undo chip, beside the message
const CHIP_IN = 8
const TAP = 26 // the chip sinks
const SHRINK = TAP + 6 // the message starts shrinking
const GONE = SHRINK + 18 // it has shrunk away: the dust puffs out
const BACK = 150 // the message grows back

// the dust: small motes thrown out from the message's middle, drifting and shrinking
const MOTES: ReadonlyArray<{ to: Vec; r: number; lag: number }> = [
  { to: [-70, -40], r: 11, lag: 0 },
  { to: [6, -66], r: 8, lag: 3 },
  { to: [72, -34], r: 12, lag: 1 },
  { to: [80, 34], r: 9, lag: 4 },
  { to: [-6, 58], r: 10, lag: 2 },
  { to: [-76, 28], r: 7, lag: 5 },
]
const mote = ({ to, r, lag }: (typeof MOTES)[number]): Layer => ({
  parent: 'face',
  a: MID,
  p: MID,
  ip: GONE - 4,
  op: GONE + 50,
  m: { p: [[GONE - 4 + lag, [0, 0], OUT], [GONE + 32 + lag, to]] },
  s: [[GONE - 4 + lag, [0, 0], OUT], [GONE + 6 + lag, [100, 100], 0], [GONE + 18 + lag, [100, 100], OUT], [GONE + 40 + lag, [0, 0]]],
  shapes: [{ d: ellipse(MID[0], MID[1], r), fill: 'grey', depth: 0.4 }],
})

const unsendMessage: Icon = {
  name: 'unsend-message',
  frames: 180,
  still: 66,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 262], s: [100, 100], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'paper', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 40, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 34], [CARD.x + 110, CARD.y + 34]), line: 7 },
        { d: bubble(CARD.x + 20, CARD.y + 78, 160, 56, 'left', 22), fill: 'white', depth: 0.6 },
        { d: line([CARD.x + 42, CARD.y + 106], [CARD.x + 140, CARD.y + 106]), line: 4 },
      ],
    },
    // the sent message: shrinks into its middle, grows back after the hold
    {
      parent: 'face',
      a: MID,
      p: MID,
      s: outAndBack<Vec>([100, 100], [0, 0], SHRINK, GONE - SHRINK, BACK, 22),
      shapes: [
        { d: bubble(MSG.x, MSG.y, MSG.w, MSG.h, 'right', 24), fill: 'main', depth: 0.6 },
        { d: line([MSG.x + 22, MSG.y + 24], [MSG.x + MSG.w - 26, MSG.y + 24]), line: 4 },
        { d: line([MSG.x + 22, MSG.y + 44], [MSG.x + MSG.w - 70, MSG.y + 44]), line: 4 },
      ],
    },
    ...MOTES.map(mote),
    // the undo chip: pops up beside the message, sinks under the tap, leaves as the dust clears
    {
      parent: 'face',
      a: CHIP,
      p: CHIP,
      s: popScale(CHIP_IN, GONE + 10),
      m: { p: outAndBack<Vec>([0, 0], [0, 6], TAP, 6, TAP + 8, 10) },
      shapes: [
        { d: pill(CHIP[0] - 40, CHIP[1] - 24, 80, 48), fill: 'white', depth: 0.6 },
        { d: arc(CHIP[0] + 2, CHIP[1] + 2, 13, 200, 470), line: 5, round: true },
        { d: line([CHIP[0] - 18, CHIP[1] - 14], [CHIP[0] - 12, CHIP[1] - 2], [CHIP[0] - 2, CHIP[1] - 10]), line: 5, round: true },
      ],
    },
    glow('root', [170, -100], 18, popIn(GONE + 10, GONE + 50)),
  ],
}

export default unsendMessage
