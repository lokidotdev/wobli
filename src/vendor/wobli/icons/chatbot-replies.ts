// Chatbot Replies
import { ellipse, line, pill, rect } from '../engine.ts'
import { CURSOR, EXT, FACE, LINE, bubble, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A bot has asked something. Three reply chips pop in under its message one after another. The pointer glides to the middle
// chip and taps it: the chip sinks, fills with colour, and the other two shrink away. After a hold the chosen chip shrinks
// too, the pointer leaves the way it came, and the bot's message waits alone again.
const CARD = { x: -146, y: -176, w: 292, h: 352 }
const BOT: Vec = [CARD.x + 44, CARD.y + 138]
const CHIP_Y = 78
const CHIP_W = 82
const CHIP_H = 48
const CHIPS = [-128, -41, 46] // each chip's left edge
const PICK = 1 // the middle chip
const DEAL = 10 // the first chip pops in
const STAGGER = 8
const ARRIVE = DEAL + STAGGER * 2 + 22 // the pointer lands
const TAP = ARRIVE + 4 // the chip sinks and fills
const DROP = TAP + 16 // the others shrink away
const CLEAR = 140 // the chosen chip leaves
const LEAVE = 128 // the pointer leaves
const centre = (i: number): Vec => [CHIPS[i] + CHIP_W / 2, CHIP_Y + CHIP_H / 2]

// a bot's head: rounded square, two eyes and an antenna
const botHead = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: line([x, y - 28], [x, y - 42]), line: 5 },
  { d: ellipse(x, y - 44, 7), fill: 'hot', depth: 0.4 },
  { d: rect(x - 28, y - 28, 56, 50, 14), fill: 'deep', depth: 0.8 },
  { d: ellipse(x - 11, y - 4, 7), fill: 'white', line: 4 },
  { d: ellipse(x + 11, y - 4, 7), fill: 'white', line: 4 },
]

const chip = (i: number): Layer => {
  const c = centre(i)
  const leave = i === PICK ? CLEAR : DROP + (i === 0 ? 0 : 4)
  return {
    parent: 'face',
    a: c,
    p: c,
    s: popScale(DEAL + i * STAGGER, leave),
    m: i === PICK ? { p: outAndBack<Vec>([0, 0], [0, 6], TAP - 2, 6, TAP + 6, 10) } : undefined,
    shapes: [
      { d: pill(CHIPS[i], CHIP_Y, CHIP_W, CHIP_H), fill: 'white', depth: 0.6 },
      { d: line([CHIPS[i] + 22, c[1]], [CHIPS[i] + CHIP_W - 22, c[1]]), line: 4 },
    ],
  }
}

const chatbotReplies: Icon = {
  name: 'chatbot-replies',
  frames: 180,
  still: 110,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [246, 262], s: [100, 100], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'paper', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 40, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 34], [CARD.x + 110, CARD.y + 34]), line: 7 },
        ...botHead(BOT),
        { d: bubble(CARD.x + 84, CARD.y + 106, 186, 74, 'left', 24), fill: 'tint', depth: 0.6 },
        { d: line([CARD.x + 106, CARD.y + 132], [CARD.x + 240, CARD.y + 132]), line: 4 },
        { d: line([CARD.x + 106, CARD.y + 154], [CARD.x + 196, CARD.y + 154]), line: 4 },
      ],
    },
    ...[0, 1, 2].map(chip),
    // the chosen chip fills: a coloured copy grows out of its middle on the tap
    {
      parent: 'face',
      a: centre(PICK),
      p: centre(PICK),
      s: popScale(TAP, CLEAR - 4),
      m: { p: outAndBack<Vec>([0, 0], [0, 6], TAP - 2, 6, TAP + 6, 10) },
      shapes: [
        { d: pill(CHIPS[PICK] + 3, CHIP_Y + 3, CHIP_W - 6, CHIP_H - 6), fill: 'main', depth: 0.6 },
        { d: line([CHIPS[PICK] + 22, centre(PICK)[1]], [CHIPS[PICK] + CHIP_W - 22, centre(PICK)[1]]), line: 4 },
      ],
    },
    {
      parent: 'root',
      m: { p: outAndBack<Vec>([136, 116], facePoint(centre(PICK)[0] + 6, centre(PICK)[1] + 8), DEAL + STAGGER * 2, 22, LEAVE, 22), s: popScale(DEAL + STAGGER * 2 - 4, LEAVE + 14) },
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [-190, -150], 20, popIn(TAP + 6, CLEAR - 16)),
    glow('root', [168, -150], 15, popIn(TAP + 12, CLEAR - 10)),
  ],
}

export default chatbotReplies
