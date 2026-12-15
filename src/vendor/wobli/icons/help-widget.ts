// Help Widget
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, bubble, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A round help button sits in the corner. It is pressed and sinks; the chat panel grows up out of it, the agent's greeting pops
// in, then the visitor's reply a beat later, with a sparkle. After the hold the messages go, the panel folds back down into the
// button the way it came, and the button waits again.
const BUTTON: Vec = [104, 138] // the help button's middle on the face
const R = 40
const PRESS = 8 // the button sinks
const RELEASE = 14
const PUSH: Vec = [-1.3, 5.9] // 6px of the extrusion: the button sinks along its own side
const OPEN = RELEASE + 2 // the panel grows out of the button
const OPEN_LEN = 18
const OPENED = OPEN + OPEN_LEN
const GREET = OPENED + 4 // the agent's message pops in
const REPLY = GREET + 12 // the visitor's reply
const QUIET = 122 // the messages pop away
const CLOSE = 136 // the panel folds back into the button
const CLOSE_LEN = 16

const PANEL = { x: -150, y: -190, w: 270, h: 296 }

const panel = (): ReadonlyArray<Shape> => [
  { d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 24), fill: 'white', depth: 1 },
  { d: poly([[PANEL.x, PANEL.y], [PANEL.x + PANEL.w, PANEL.y], [PANEL.x + PANEL.w, PANEL.y + 62], [PANEL.x, PANEL.y + 62]], [24, 24, 0, 0]), fill: 'main' },
  { d: ellipse(PANEL.x + 36, PANEL.y + 31, 16), fill: 'white', depth: 0.3 },
  { d: line([PANEL.x + 64, PANEL.y + 24], [PANEL.x + 150, PANEL.y + 24]), line: 5 },
  { d: line([PANEL.x + 64, PANEL.y + 42], [PANEL.x + 120, PANEL.y + 42]), line: 4 },
  { d: pill(PANEL.x + 18, PANEL.y + PANEL.h - 50, PANEL.w - 36, 34), fill: 'paper', depth: 0.3 },
]

const message = (x: number, y: number, w: number, side: 'left' | 'right', fill: Shape['fill'], at: number, gone: number): Layer => {
  const foot: Vec = side === 'left' ? [x + 6, y + 70] : [x + w - 6, y + 70]
  return {
    parent: 'panel',
    a: foot,
    p: foot,
    m: popIn(at, gone),
    shapes: [
      { d: bubble(x, y, w, 40, side, 16), fill, depth: 0.5 },
      { d: line([x + 18, y + 20], [x + w - 24, y + 20]), line: 4 },
    ],
  }
}

const helpWidget: Icon = {
  name: 'help-widget',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [246, 268], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    {
      id: 'panel',
      parent: 'face',
      a: BUTTON,
      p: BUTTON,
      s: [[OPEN, [0, 0], SOFT], [OPENED, [100, 100], 0], [CLOSE, [100, 100], IN], [CLOSE + CLOSE_LEN, [0, 0]]],
      ip: OPEN,
      op: CLOSE + CLOSE_LEN,
      shapes: panel(),
    },
    message(PANEL.x + 18, PANEL.y + 80, 170, 'left', 'paper', GREET, QUIET + 4),
    message(PANEL.x + 62, PANEL.y + 150, 150, 'right', 'tint', REPLY, QUIET),
    // the button: a base it sinks into, and the cap with a speech glyph
    { parent: 'face', shapes: [{ d: ellipse(BUTTON[0], BUTTON[1], R + 6), fill: 'deep', depth: 0.6 }] },
    {
      parent: 'face',
      m: { p: outAndBack<Vec>([0, 0], PUSH, PRESS, 4, RELEASE, 6), x: outAndBack(0, -6, PRESS, 4, RELEASE, 6) },
      shapes: [
        { d: ellipse(BUTTON[0], BUTTON[1], R), fill: 'main', depth: 0.6 },
        { d: bubble(BUTTON[0] - 18, BUTTON[1] - 16, 36, 24, 'left', 10), fill: 'white' },
      ],
    },
    glow('root', [170, -200], 22, popIn(REPLY + 4, QUIET - 6)),
    glow('root', [-200, -120], 15, popIn(REPLY + 10, QUIET)),
  ],
}

export default helpWidget
