// Keyboard Focus
import { line, pill, rect } from '../engine.ts'
import { SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A panel of four buttons and a Tab key under it. Each time the key goes down, the gold focus ring hops to the next button
// in reading order, and the button it lands on gives a little bump. When it reaches the last a sparkle lands; after the
// hold one more press wraps the ring round to the first button, where it began.
const PANEL = { x: -206, y: -196, w: 380, h: 222 }
const BUTTONS: ReadonlyArray<Vec> = [
  [-106, -134],
  [74, -134],
  [-106, -38],
  [74, -38],
]
const BTN = { w: 124, h: 54 }
const RING = 17 // how far the ring stands out round a button
const KEY: Vec = [-40, 120]

const PRESSES = [14, 40, 66, 128] // the last press wraps round to the first button
const HOP = 8
const LAST = PRESSES[2] + HOP

const ring = (c: Vec) => rect(c[0] - BTN.w / 2 - RING, c[1] - BTN.h / 2 - RING, BTN.w + RING * 2, BTN.h + RING * 2, 26)
const RING_D: Track<string> = [
  [0, ring(BUTTONS[0]), 0],
  ...PRESSES.flatMap((t, k): Array<Key<string>> => [[t + 2, ring(BUTTONS[k]), SOFT], [t + 2 + HOP, ring(BUTTONS[(k + 1) % BUTTONS.length]), 0]]),
]

const KEY_DOWN: Track<Vec> = PRESSES.flatMap((t) => outAndBack<Vec>([0, 0], [-1, 6], t, 3, t + 4, 5))

// the button the ring lands on bumps as it arrives
const bump = (i: number): Track<Vec> =>
  PRESSES.flatMap((t, k) => ((k + 1) % BUTTONS.length === i ? outAndBack<Vec>([100, 100], [108, 108], t + 2 + HOP - 2, 3, t + 2 + HOP + 1, 6) : []))

const keyboardFocus: Icon = {
  name: 'keyboard-focus',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 260], s: [94, 94], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [{ d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 26), fill: 'white', depth: 1 }] },
    { parent: 'face', shapes: [{ d: RING_D, fill: 'gold', depth: 0.2 }] },
    ...BUTTONS.map(([x, y], i) => ({
      parent: 'face',
      a: [x, y] as Vec,
      p: [x, y] as Vec,
      s: bump(i),
      shapes: [
        { d: rect(x - BTN.w / 2, y - BTN.h / 2, BTN.w, BTN.h, 20), fill: i ? 'tint' : 'main', depth: 0.5 },
        { d: pill(x - 34, y - 7, 68, 14), fill: 'white', depth: 0.15 },
      ] as ReadonlyArray<Shape>,
    })),
    // the Tab key: a wide cap with an arrow running into a bar
    {
      parent: 'face',
      p: KEY_DOWN,
      shapes: [
        { d: rect(KEY[0] - 90, KEY[1] - 40, 180, 80, 22), fill: 'white', depth: 1 },
        { d: line([KEY[0] - 40, KEY[1]], [KEY[0] + 30, KEY[1]]), line: 8, round: true },
        { d: line([KEY[0] + 12, KEY[1] - 18], [KEY[0] + 30, KEY[1]], [KEY[0] + 12, KEY[1] + 18]), line: 8, round: true },
        { d: line([KEY[0] + 44, KEY[1] - 22], [KEY[0] + 44, KEY[1] + 22]), line: 8, round: true },
      ],
    },
    glow('root', [-228, -214], 18, popIn(LAST + 4, PRESSES[3] - 14)),
    glow('root', [210, 130], 14, popIn(LAST + 10, PRESSES[3] - 8)),
  ],
}

export default keyboardFocus
