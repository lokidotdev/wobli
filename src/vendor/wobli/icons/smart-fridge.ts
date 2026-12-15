// Smart Fridge
import { ellipse, line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, check, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A smart fridge stands with a screen on its door. The door swings open on its hinge to show the shelves, holds a moment,
// and swings shut again; then the screen takes stock, a check ticking onto each line of its list in turn, and a sparkle
// lands. After the hold the checks clear, last first.
const BODY = { x: -112, y: -200, w: 224, h: 400 }
const SPLIT = -66 // where the freezer door ends and the main door starts
const HINGE = BODY.x
const SCREEN = { x: -64, y: -28, w: 124, h: 128 }
const LIST = [-2, 34, 70] // the list's lines

const OPEN = 10 // the door starts to swing open
const HALF = 10 // frames to stand edge on
const OPENED = OPEN + HALF * 2
const SHUT = OPENED + 22 // it swings back
const SHUTTED = SHUT + HALF * 2
const TICKS = [SHUTTED + 6, SHUTTED + 18, SHUTTED + 30]
const CLEAR = 140
const CLEAR_GAP = 5

// the door's outside folds to edge on and back; its inside opens out past the hinge between the two
const OUTSIDE_S: Track<Vec> = [[OPEN, [100, 100], IN], [OPEN + HALF, [0, 100], 0], [SHUT + HALF, [0, 100], SOFT], [SHUTTED, [100, 100]]]
const INSIDE_S: Track<Vec> = [[OPEN + HALF, [0, 100], SOFT], [OPENED, [-60, 100], 0], [SHUT, [-60, 100], IN], [SHUT + HALF, [0, 100]]]
const DOOR = rect(BODY.x, SPLIT, BODY.w, BODY.y + BODY.h - SPLIT, 22)

const tick = (y: number, i: number): Layer => {
  const c: Vec = [SCREEN.x + 22, y]
  return { parent: 'door', a: c, p: c, s: popScale(TICKS[i], CLEAR + (2 - i) * CLEAR_GAP), shapes: [{ d: check(c, 24), line: 7 }] }
}

const smartFridge: Icon = {
  name: 'smart-fridge',
  frames: 180,
  still: 124,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 254], s: [90, 90], shapes: [] },
    {
      id: 'fridge',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(BODY.x, BODY.y, BODY.w, BODY.h, 26), fill: 'main', depth: 1 },
        // the inside, seen when the door is open: shelves and what is on them
        { d: rect(BODY.x + 14, SPLIT + 12, BODY.w - 28, BODY.y + BODY.h - SPLIT - 26, 14), fill: 'tint', depth: 0.1 },
        ...[40, 120].map((y): Shape => ({ d: line([BODY.x + 14, y], [BODY.x + BODY.w - 14, y]), line: 4 })),
        { d: rect(-80, -14, 34, 54, 8), fill: 'ok', depth: 0.3 },
        { d: rect(-36, 2, 40, 38, 6), fill: 'gold', depth: 0.3 },
        { d: ellipse(40, 22, 18), fill: 'hot', depth: 0.3 },
        { d: rect(-60, 80, 60, 40, 8), fill: 'deep', depth: 0.3 },
        { d: ellipse(42, 100, 20), fill: 'white', depth: 0.3 },
        // the freezer door
        { d: rect(BODY.x, BODY.y, BODY.w, SPLIT - BODY.y - 6, 22), fill: 'main', depth: 0.5 },
        { d: pill(BODY.x + BODY.w - 34, BODY.y + 40, 14, 60), fill: 'white', depth: 0.4 },
      ],
    },
    // the main door: its outside with the screen
    {
      id: 'door',
      parent: 'fridge',
      a: [HINGE, 0],
      p: [HINGE, 0],
      s: OUTSIDE_S,
      shapes: [
        { d: DOOR, fill: 'main', depth: 0.6 },
        { d: pill(BODY.x + BODY.w - 34, SPLIT + 30, 14, 90), fill: 'white', depth: 0.4 },
        { d: rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 14), fill: 'white', depth: 0.2 },
        ...LIST.map((y, i): Shape => ({ d: line([SCREEN.x + 44, y], [SCREEN.x + SCREEN.w - 18 - i * 14, y]), line: 5, round: true })),
      ],
    },
    ...LIST.map(tick),
    // the door's inside, swung out past the hinge
    {
      parent: 'fridge',
      a: [HINGE, 0],
      p: [HINGE, 0],
      s: INSIDE_S,
      ip: OPEN + HALF,
      op: SHUT + HALF + 1,
      shapes: [
        { d: DOOR, fill: 'white', depth: 0.6 },
        ...[30, 110].map((y): Shape => ({ d: rect(BODY.x + 20, y, BODY.w - 40, 40, 8), fill: 'grey', depth: 0.3 })),
      ],
    },
    glow('root', [180, -196], 24, popIn(TICKS[2] + 4, CLEAR - 10)),
    glow('root', [-206, 60], 15, popIn(TICKS[2] + 10, CLEAR - 6)),
  ],
}

export default smartFridge
