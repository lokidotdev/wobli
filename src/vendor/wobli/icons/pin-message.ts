// Pin Message
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT, slide } from '../motions.ts'
import { EXT, FACE, LINE, bubble, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A chat card holds three messages. A pin drops onto the bottom one, which takes the hit, then carries it up to the top
// while the other two step down a slot each, one a beat behind the other. After a hold they trade back on the same path,
// and the pin lifts off the way it came.
const CARD = { x: -150, y: -196, w: 300, h: 392 }
const SLOT = 106 // between one message and the next
const ROWS = [-114, -8, 98] // each message's top, top to bottom
const DROP = 22 // the pin lands
const MOVE = DROP + 12 // the pinned message starts up
const LEN = 40
const HOLD = 56
const BACK = MOVE + LEN + HOLD // the messages start home
const LIFT = BACK + LEN + 4 // the pin lifts off
const PIN: Vec = [8, 116] // where the pin's tip lands, on the bottom message

// a message: a bubble and one or two ink lines
const message = (y: number, side: 'left' | 'right', w: number, fill: Shape['fill'], lines: number): ReadonlyArray<Shape> => {
  const x = side === 'left' ? CARD.x + 20 : CARD.x + CARD.w - 20 - w
  return [
    { d: bubble(x, y, w, 56, side, 22), fill, depth: 0.6 },
    ...Array.from({ length: lines }, (_, i): Shape => ({ d: line([x + 22, y + 20 + i * 18], [x + w - 30 - i * 30, y + 20 + i * 18]), line: 4 })),
  ]
}

const row = (i: number, to: number, lag: number, shapes: ReadonlyArray<Shape>, extra: Partial<Layer> = {}): Layer => ({
  parent: 'face',
  m: slide([0, to * SLOT], MOVE + lag, HOLD - lag, LEN),
  shapes,
  ...extra,
})

const pinMessage: Icon = {
  name: 'pin-message',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [248, 262], s: [90, 90], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'paper', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 40, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 34], [CARD.x + 110, CARD.y + 34]), line: 7 },
      ],
    },
    // the other two step down a slot each, the lower one first, then come back up
    row(1, 1, 0, message(ROWS[1], 'right', 156, 'white', 1)),
    row(0, 1, 5, message(ROWS[0], 'left', 176, 'white', 2)),
    // the pinned message: takes the pin's hit, then rides two slots up and back
    { id: 'pinned', parent: 'face', m: [hit(DROP, [0, 8], 0.6), slide([0, -2 * SLOT], MOVE, HOLD, LEN)], shapes: message(ROWS[2], 'left', 186, 'tint', 2) },
    // the pin: drops onto the message's corner, rides with it, lifts off once it is home
    {
      parent: 'pinned',
      a: PIN,
      p: PIN,
      s: popScale(DROP - 20, LIFT + 6),
      m: { p: [[DROP - 18, [10, -110], IN], [DROP, [0, 0], 0], [LIFT, [0, 0], SOFT], [LIFT + 22, [10, -110]]] },
      shapes: [
        { d: line(PIN, [PIN[0], PIN[1] - 34]), line: 7 },
        { d: rect(PIN[0] - 16, PIN[1] - 52, 32, 20, 5), fill: 'hot', depth: 0.5 },
        { d: ellipse(PIN[0], PIN[1] - 70, 30, 22), fill: 'hot', depth: 0.8 },
      ],
    },
    glow('root', [-178, -140], 20, popIn(MOVE + LEN, BACK - 6)),
    glow('root', [180, -30], 14, popIn(MOVE + LEN + 6, BACK)),
  ],
}

export default pinMessage
