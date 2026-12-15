// Captions Toggle
import { arc, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A video plays above a CC button. The pointer glides in and taps the button: it turns edge on and flips over to its lit
// gold side, and a caption strip pops up along the bottom of the video, its two lines typing in. After the hold the pointer
// taps again, the button flips back to plain white and the strip's lines rub out before it shrinks away.
const VIDEO = { x: -206, y: -196, w: 372, h: 226 }
const STRIP = { x: VIDEO.x + 30, y: VIDEO.y + VIDEO.h - 84, w: VIDEO.w - 60, h: 64 }
const BUTTON: Vec = [-34, 134]
const BTN = { w: 156, h: 82 }

const ON = 24 // the first tap
const OFF = 122 // the second tap
const FLIP = 6 // frames for each half of the flip
const SHOW = ON + FLIP * 2 // the strip pops
const TYPE = SHOW + 6
const LINES: ReadonlyArray<readonly [number, number]> = [
  [STRIP.y + 20, 230],
  [STRIP.y + 44, 160],
]
const HIDE = OFF + FLIP * 2

// edge on and back, swapping faces on the frame it's edge on
const flip = (t: number): Track<Vec> => [[t, [100, 100], IN], [t + FLIP, [0, 100], SOFT], [t + FLIP * 2, [100, 100]]]

// the letters C C, each an arc open to the right
const cc = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: rect(BUTTON[0] - BTN.w / 2, BUTTON[1] - BTN.h / 2, BTN.w, BTN.h, 22), fill, depth: 0.8 },
  ...[-26, 26].map((dx): Shape => ({ d: arc(BUTTON[0] + dx, BUTTON[1], 20, 50, 310), line: 9, round: true })),
]

const captionLine = (i: number, w: number) => pill(STRIP.x + (STRIP.w - LINES[i][1]) / 2, LINES[i][0] - 6, Math.max(w, 12), 12)

const pointer = (tap: number): Layer => ({
  parent: 'root',
  p: facePoint(BUTTON[0] + 30, BUTTON[1] + 10),
  ip: tap - 26,
  op: tap + 40,
  m: [{ p: outAndBack<Vec>([96, 30], [0, 0], tap - 22, 20, tap + 8, 20) }, { s: popScale(tap - 26, tap + 12) }],
  shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
})

const captionsToggle: Icon = {
  name: 'captions-toggle',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 252], s: [92, 92], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(VIDEO.x, VIDEO.y, VIDEO.w, VIDEO.h, 26), fill: 'deep', depth: 1 },
        { d: poly([[-44, -150], [16, -118], [-44, -86]], 8), fill: 'white', depth: 0.3 },
      ],
    },
    // the caption strip and its lines
    { parent: 'face', a: [0, STRIP.y + STRIP.h], p: [0, STRIP.y + STRIP.h], s: popScale(SHOW, HIDE + 10), shapes: [{ d: rect(STRIP.x, STRIP.y, STRIP.w, STRIP.h, 14), fill: 'ink', depth: 0.2 }] },
    ...LINES.map((_, i): Layer => ({
      parent: 'face',
      ip: TYPE + i * 8,
      op: HIDE + 10,
      shapes: [{ d: outAndBack(captionLine(i, 0), captionLine(i, LINES[i][1]), TYPE + i * 8, 12, HIDE - 6 + (1 - i) * 4, 8), fill: 'white' }],
    })),
    // the button: white face before the first flip and after the second, gold between
    { id: 'button', parent: 'face', a: BUTTON, p: BUTTON, s: [...flip(ON), ...flip(OFF)], shapes: [] },
    { parent: 'button', op: ON + FLIP, shapes: cc('white') },
    { parent: 'button', ip: ON + FLIP, op: OFF + FLIP, shapes: cc('gold') },
    { parent: 'button', ip: OFF + FLIP, shapes: cc('white') },
    pointer(ON),
    pointer(OFF),
    glow('root', [-214, -196], 18, popIn(TYPE + 22, OFF - 30)),
    glow('root', [196, 150], 14, popIn(TYPE + 28, OFF - 24)),
  ],
}

export default captionsToggle
