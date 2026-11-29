// Mention Ping
import { arc, ellipse, line, pill, rect } from '../engine.ts'
import { hop } from '../motions.ts'
import { EXT, FACE, LINE, bubble, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A chat card lies open with three messages. An @ bubble pops onto its corner and hops; on the frame it slams down the
// message that mentions you lights up, its highlight sweeping in from the left edge. After a hold the highlight draws back
// the way it came and the bubble pops away.
const CARD = { x: -130, y: -142, w: 260, h: 284 }
const ROWS = [-40, 22, 84] // message rows, top to bottom
const MENTIONED = 1 // the row that names you
const ROW_X = CARD.x + 16
const ROW_W = CARD.w - 32
const ROW_H = 54
const APPEAR = 6 // the @ pops in
const HOP_AT = 10 // its hop starts
const SLAM = HOP_AT + 54 // the hop comes down through rest
const CLEAR = 140 // the highlight draws back
const GONE = 150 // the @ pops away
const AT: Vec = [96, -176] // the @ bubble's centre, over the card's corner

// a message row: avatar dot and two lines
const row = (y: number): ReadonlyArray<Shape> => [
  { d: ellipse(ROW_X + 24, y, 15), fill: 'deep', depth: 0.4 },
  { d: line([ROW_X + 52, y - 9], [ROW_X + ROW_W - 30, y - 9]) },
  { d: line([ROW_X + 52, y + 10], [ROW_X + ROW_W - 76, y + 10]) },
]

// an @ in ink: inner ring, its stem, and the open outer loop
const atSign = ([x, y]: Vec, r: number): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, r * 0.38), line: 6 },
  { d: line([x + r * 0.38, y - r * 0.38], [x + r * 0.38, y + r * 0.2]) + arc(x + r * 0.62, y + r * 0.2, r * 0.24, 180, 0).replace(/^M/, 'L'), line: 6, round: true },
  { d: arc(x, y, r, 10, 300), line: 6, round: true },
]

const HIGHLIGHT_EDGE: Vec = [ROW_X, ROWS[MENTIONED]]

const mentionPing: Icon = {
  name: 'mention-ping',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [246, 270], s: [104, 104], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'paper', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 40, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 34], [CARD.x + 110, CARD.y + 34]), line: 7 },
      ],
    },
    // the highlight behind the mentioned row, swept in from its left edge on the slam
    {
      parent: 'face',
      a: HIGHLIGHT_EDGE,
      p: HIGHLIGHT_EDGE,
      s: outAndBack<Vec>([0, 100], [100, 100], SLAM, 26, CLEAR, 22),
      shapes: [{ d: pill(ROW_X, ROWS[MENTIONED] - ROW_H / 2, ROW_W, ROW_H), fill: 'gold', depth: 0.3 }],
    },
    { parent: 'face', shapes: ROWS.flatMap(row) },
    // the @ bubble: pops in, hops, and lands on the beat the row lights
    {
      parent: 'root',
      a: [AT[0] - 30, AT[1] + 56],
      p: [AT[0] - 30, AT[1] + 56],
      s: popScale(APPEAR, GONE),
      m: { ...hop, at: HOP_AT },
      shapes: [{ d: bubble(AT[0] - 50, AT[1] - 42, 100, 84, 'left', 26), fill: 'gold', depth: 0.8 }, ...atSign(AT, 27)],
    },
    glow('root', [-176, -150], 22, popIn(SLAM + 4, CLEAR - 10)),
    glow('root', [190, -40], 15, popIn(SLAM + 10, CLEAR - 4)),
  ],
}

export default mentionPing
