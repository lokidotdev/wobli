// Pack Suitcase
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Motion, Shape, Track, Vec } from '../engine.ts'

// An open suitcase lies on the table, lid back. A folded shirt, a book and a wash bag drop in one after another, each
// landing with a little bounce. The lid swings over and shuts, and the zip runs along the front with a sparkle. After the
// hold the zip runs back, the lid swings open and the things lift out the way they dropped in, last first.
const BASE = { x: -150, y: -30, w: 300, h: 160 }
const HINGE = BASE.y
const DROP_FROM: Vec = [0, -170]
const ITEMS: ReadonlyArray<Vec> = [[-78, 50], [14, 46], [94, 56]] // where each lands, on the face
const ZIP_Y = BASE.y + BASE.h - 22

const FIRST = 10 // the first thing starts to fall
const GAP = 12
const FALL = 16
const LANDED = FIRST + GAP * 2 + FALL
const SHUT = LANDED + 6 // the lid starts over
const HALF = 10 // frames to stand on its hinge
const CLOSED = SHUT + HALF * 2
const ZIP = CLOSED + 4
const ZIP_LEN = 18
const UNZIP = 124
const OPEN = UNZIP + ZIP_LEN + 2
const OPENED = OPEN + HALF * 2
const LIFT = OPENED + 2 // the last one lifts out first
const LIFT_GAP = 4

// each thing: pops into view above, falls on IN, takes the landing; lifts back out on SOFT and pops away
const fall = (i: number): ReadonlyArray<Motion> => {
  const t = FIRST + i * GAP
  const up = LIFT + (2 - i) * LIFT_GAP
  const p: Track<Vec> = [[t, DROP_FROM, IN], [t + FALL, [0, 0], 0], [up, [0, 0], SOFT], [up + 14, DROP_FROM]]
  return [{ p }, hit(t + FALL, [0, 8], 0.5)]
}

const things: ReadonlyArray<(c: Vec) => ReadonlyArray<Shape>> = [
  // a folded shirt with its collar
  ([x, y]) => [
    { d: rect(x - 50, y - 44, 100, 88, 12), fill: 'gold', depth: 0.6 },
    { d: poly([[x - 20, y - 44], [x, y - 22], [x + 20, y - 44]], 4), fill: 'white', line: 4 },
    { d: line([x, y - 22], [x, y + 30]), line: 4 },
  ],
  // a book
  ([x, y]) => [
    { d: rect(x - 34, y - 48, 68, 96, 8), fill: 'deep', depth: 0.8 },
    { d: rect(x - 20, y - 30, 40, 16, 4), fill: 'white', line: 4 },
  ],
  // a wash bag
  ([x, y]) => [
    { d: rect(x - 36, y - 36, 72, 72, 22), fill: 'white', depth: 0.7 },
    { d: line([x - 26, y - 18], [x + 26, y - 18]), line: 4 },
    { d: ellipse(x + 20, y - 18, 6), fill: 'gold', line: 3 },
  ],
]

const thing = (i: number): Layer => {
  const c = ITEMS[i]
  const t = FIRST + i * GAP
  return {
    parent: 'case',
    a: c,
    p: c,
    m: fall(i),
    s: popScale(t - 8, LIFT + (2 - i) * LIFT_GAP + 2),
    shapes: things[i](c),
  }
}

// the lid swings over its hinge: the lining folds to edge on, then the outside opens out over the case
const LINING_S: Track<Vec> = [[SHUT, [100, 100], IN], [SHUT + HALF, [100, 0], 0], [OPEN + HALF, [100, 0], SOFT], [OPENED, [100, 100]]]
const OUTSIDE_S: Track<Vec> = [[SHUT + HALF, [100, 0], SOFT], [CLOSED, [100, -100], 0], [OPEN, [100, -100], IN], [OPEN + HALF, [100, 0]]]

const packSuitcase: Icon = {
  name: 'pack-suitcase',
  frames: 210,
  still: 110,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 240], s: [100, 100], shapes: [] },
    {
      id: 'case',
      parent: 'root',
      tilt: FACE,
      m: hit(CLOSED, [0, 6], 0.6),
      shapes: [
        { d: rect(BASE.x, BASE.y, BASE.w, BASE.h, 28), fill: 'main', depth: 1 },
        { d: rect(BASE.x + 16, BASE.y + 14, BASE.w - 32, BASE.h - 30, 18), fill: 'tint', depth: 0.2 },
      ],
    },
    // the open lid, lining up, folding over its hinge
    {
      parent: 'case',
      a: [0, HINGE],
      p: [0, HINGE],
      s: LINING_S,
      shapes: [
        { d: rect(BASE.x, HINGE - BASE.h, BASE.w, BASE.h, 28), fill: 'main', depth: 0.5 },
        { d: rect(BASE.x + 16, HINGE - BASE.h + 16, BASE.w - 32, BASE.h - 30, 18), fill: 'tint', depth: 0.1 },
        { d: line([BASE.x + 40, HINGE - 60], [BASE.x + BASE.w - 40, HINGE - 60]), line: 4 },
      ],
    },
    ...[0, 1, 2].map(thing),
    // the lid's outside: opens out over the case once the lid has passed upright
    {
      id: 'lid',
      parent: 'case',
      a: [0, HINGE],
      p: [0, HINGE],
      s: OUTSIDE_S,
      ip: SHUT + HALF,
      op: OPEN + HALF + 1,
      shapes: [
        { d: rect(BASE.x, HINGE - BASE.h, BASE.w, BASE.h, 28), fill: 'main', depth: 0.6 },
        ...[-60, 60].map((x): Shape => ({ d: rect(x - 12, HINGE - BASE.h, 24, BASE.h, 0), fill: 'gold', line: 4 })),
        { d: pill(-44, HINGE - BASE.h + 40, 88, 22), fill: 'deep', depth: 0.4 },
      ],
    },
    // the zip along the front of the shut case, and its pull riding the end
    {
      parent: 'case',
      ip: CLOSED,
      op: OPEN,
      shapes: [{ d: line([BASE.x + 24, ZIP_Y], [BASE.x + BASE.w - 24, ZIP_Y]), line: 4, trim: outAndBack(0, 1, ZIP, ZIP_LEN, UNZIP, ZIP_LEN) }],
    },
    {
      parent: 'case',
      a: [BASE.x + 24, ZIP_Y],
      p: [BASE.x + 24, ZIP_Y],
      m: { p: outAndBack<Vec>([0, 0], [BASE.w - 48, 0], ZIP, ZIP_LEN, UNZIP, ZIP_LEN) },
      s: popScale(CLOSED, UNZIP + ZIP_LEN - 6),
      shapes: [{ d: rect(BASE.x + 14, ZIP_Y - 4, 20, 30, 6), fill: 'gold', depth: 0.5 }],
    },
    glow('root', [176, -150], 24, popIn(ZIP + ZIP_LEN, UNZIP - 10)),
    glow('root', [-196, 100], 15, popIn(ZIP + ZIP_LEN + 6, UNZIP - 6)),
  ],
}

export default packSuitcase
