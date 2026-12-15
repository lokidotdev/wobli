// Virtual Card
import { ellipse, line, rect } from '../engine.ts'
import { SOFT, IN } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A phone shows a dashed card outline: a card about to be issued. The outline pulses, then a real bank card grows out of the
// screen and rises up over the top of the phone with a sparkle. After the hold it sinks back down into the screen and shrinks
// away, leaving the outline.
const OUTLINE = { x: -56, y: -60, w: 112, h: 72 }
const PULSE = 8 // the outline pulses
const ISSUE = 22 // the card grows out of the screen
const RISE_LEN = 24
const RISEN = ISSUE + RISE_LEN
const SINK = 126 // it sinks back into the screen
const MID: Vec = [0, OUTLINE.y + OUTLINE.h / 2]
const UP: Vec = [40, -150] // where the card floats to, over the phone's top right

const dashes = (): ReadonlyArray<Shape> => {
  const { x, y, w, h } = OUTLINE
  const n = 4
  const along = (a: Vec, b: Vec): ReadonlyArray<Shape> =>
    Array.from({ length: n }, (_, k): Shape => {
      const [u0, u1] = [(k + 0.2) / n, (k + 0.8) / n]
      return { d: line([a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0], [a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1]), line: 4, round: true }
    })
  return [...along([x, y], [x + w, y]), ...along([x, y + h], [x + w, y + h]), ...along([x, y], [x, y + h]).slice(1, 3), ...along([x + w, y], [x + w, y + h]).slice(1, 3)]
}

// the card, drawn about 0 0
const CARD = { w: 190, h: 120 }
const card = (): ReadonlyArray<Shape> => [
  { d: rect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 16), fill: 'main', depth: 0.6 },
  { d: rect(-CARD.w / 2 + 18, -CARD.h / 2 + 22, 36, 28, 7), fill: 'gold', depth: 0.2 },
  { d: line([-CARD.w / 2 + 18, 22], [CARD.w / 2 - 40, 22]), line: 6, round: true },
  { d: line([-CARD.w / 2 + 18, 42], [-10, 42]), line: 4, round: true },
  { d: ellipse(CARD.w / 2 - 34, -CARD.h / 2 + 34, 14), fill: 'white' },
]

const virtualCard: Icon = {
  name: 'virtual-card',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [232, 300], s: [98, 98], shapes: [] },
    { id: 'phone', parent: 'root', tilt: FACE, shapes: phoneBody(32, 'deep') },
    {
      parent: 'phone',
      shapes: [
        { d: PHONE_SCREEN(22), fill: 'tint' },
        { d: line([-46, 46], [46, 46]), line: 6, round: true },
        { d: line([-30, 70], [30, 70]), line: 4, round: true },
        { d: rect(-50, 96, 100, 28, 14), fill: 'white', depth: 0.3 },
      ],
    },
    { parent: 'phone', a: MID, p: MID, s: [[PULSE, [100, 100], SOFT], [PULSE + 6, [110, 110], IN], [PULSE + 12, [100, 100]]], shapes: dashes() },
    {
      parent: 'phone',
      p: outAndBack<Vec>(MID, UP, ISSUE, RISE_LEN, SINK, RISE_LEN),
      r: outAndBack(0, -8, ISSUE, RISE_LEN, SINK, RISE_LEN),
      s: popScale(ISSUE, SINK + RISE_LEN - 10),
      shapes: card(),
    },
    glow('root', [190, -230], 22, popIn(RISEN, SINK - 8)),
    glow('root', [-170, -120], 15, popIn(RISEN + 6, SINK - 2)),
  ],
}

export default virtualCard
