// Moving Boxes
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Motion, Shape, Track, Vec } from '../engine.ts'

// A box truck waits with its roll-up shutter open. One by one three cartons pop in over the hold and drop into it, bottom
// row first, and the truck dips on its wheels under each. With the stack loaded the shutter rolls down and a check pops over
// the cab. After the hold the check goes, the shutter rolls up and the cartons pop away, last in first out.
const HOLD = { x: -150, y: -158, w: 184, h: 112 } // the opening in the cargo body
const SHUT_H = 14 // the shutter rolled up into the top of the opening
const LIFT = -118 // how far above its spot a carton pops in

// each carton: its spot in the hold (x y w h), the frame it pops in, the frame it pops away
const BOXES: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
  [-138, -108, 76, 50, 8, 148],
  [-54, -108, 76, 50, 26, 144],
  [-102, -150, 68, 42, 44, 140],
]
const FALL = 8 // frames a carton hangs after popping in before it drops
const DROP = 14 // frames the drop takes
const CLOSE = BOXES[2][4] + FALL + DROP + 10 // the shutter rolls down
const ROLL = 20
const DONE = CLOSE + ROLL // the check pops
const CLEAR = 116 // the check pops away
const OPEN = CLEAR + 4 // the shutter rolls up
const BADGE: Vec = [84, -178]

const carton = (x: number, y: number, w: number, h: number): ReadonlyArray<Shape> => [
  { d: rect(x, y, w, h, 6), fill: 'gold', depth: 0.6 },
  { d: rect(x + w / 2 - 8, y, 16, h * 0.46, 2), fill: 'white', line: 4 },
  { d: line([x + 12, y + h - 14], [x + 30, y + h - 14]), line: 4 },
]

const box = ([x, y, w, h, t, out]: (typeof BOXES)[number]): Layer => ({
  parent: 'body',
  a: [x + w / 2, y + h],
  p: [[t + FALL, [x + w / 2, y + h + LIFT], IN], [t + FALL + DROP, [x + w / 2, y + h]]],
  s: popScale(t, out),
  shapes: carton(x, y, w, h),
})

const shutter = (h: number) => rect(HOLD.x, HOLD.y, HOLD.w, h, 8)
const SHUTTER: Track<string> = outAndBack(shutter(SHUT_H), shutter(HOLD.h), CLOSE, ROLL, OPEN, ROLL)
const SLATS = [-28, -56, -84].map((y) => HOLD.y + SHUT_H + y)
const HANDLE: Track<Vec> = outAndBack<Vec>([0, 0], [0, HOLD.h - SHUT_H], CLOSE, ROLL, OPEN, ROLL)

// the truck dips under each carton the frame it lands
const DIPS: ReadonlyArray<Motion> = BOXES.map(([, , , , t]) => hit(t + FALL + DROP, [1, 5], 0.6))

const movingBoxes: Icon = {
  name: 'moving-boxes',
  frames: 180,
  still: 112,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [284, 304], s: [96, 96], shapes: [] },
    { id: 'truck', parent: 'root', m: DIPS, shapes: [] },
    {
      id: 'body',
      parent: 'truck',
      tilt: FACE,
      shapes: [
        { d: rect(-182, -44, 334, 22, 8), fill: 'deep', depth: 0.8 },
        { d: rect(-170, -176, 224, 142, 14), fill: 'white', depth: 1 },
        { d: poly([[60, -124], [112, -124], [152, -74], [152, -34], [60, -34]], [10, 10, 10, 8, 4]), fill: 'main', depth: 1 },
        { d: poly([[74, -110], [106, -110], [134, -78], [74, -78]], [6, 6, 4, 4]), fill: 'tint', depth: 0.3 },
        { d: rect(138, -60, 14, 12, 3), fill: 'gold', depth: 0.3 },
        { d: rect(HOLD.x, HOLD.y, HOLD.w, HOLD.h, 8), fill: 'deep' },
      ],
    },
    ...BOXES.map(box),
    { id: 'shutter', parent: 'body', shapes: [{ d: SHUTTER, fill: 'grey', depth: 0.5 }] },
    // slats ride the shutter's face, showing only as far as it has rolled down
    { parent: 'body', clip: 'shutter', p: HANDLE, shapes: SLATS.map((y): Shape => ({ d: line([HOLD.x, y], [HOLD.x + HOLD.w, y]), line: 4 })) },
    { parent: 'body', p: HANDLE, shapes: [{ d: pill(HOLD.x + HOLD.w / 2 - 20, HOLD.y + SHUT_H - 12, 40, 8), fill: 'ink', line: false }] },
    {
      parent: 'body',
      shapes: [-104, 100].flatMap((x): ReadonlyArray<Shape> => [
        { d: ellipse(x, -22, 28), fill: 'deep', depth: 0.6 },
        { d: ellipse(x, -22, 10), fill: 'white', line: 4 },
      ]),
    },
    { parent: 'root', a: BADGE, p: BADGE, s: popScale(DONE, CLEAR), shapes: checkBadge(BADGE, 28) },
    glow('root', [-160, -196], 20, popIn(DONE + 6, CLEAR - 10)),
    glow('root', [150, -110], 14, popIn(DONE + 12, CLEAR - 4)),
  ],
}

export default movingBoxes
