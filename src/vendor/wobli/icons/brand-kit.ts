// Brand Kit
import { ellipse, line, poly, rect } from '../engine.ts'
import { spring } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A brand board with a closed swatch deck pinned at its corner and an empty logo tile. The deck fans open strip by strip about
// its rivet; as it settles the logo's three shapes are thrown out of the tile's middle and spring into place, and two sparkles
// answer. After the hold the shapes shrink away and the deck closes, last strip out first home.
const RIVET: Vec = [-92, 78] // the swatch deck turns about this pin
const STRIP = { x: -120, y: -74, w: 56, h: 168 }
const FAN: ReadonlyArray<readonly [Shape['fill'], number]> = [
  ['deep', -44],
  ['ok', -22],
  ['gold', 0], // the back of the deck stays put; the others fan off it
  ['main', 22],
]
const OPEN = 10 // the first strip starts to fan
const OPEN_GAP = 5
const OPEN_LEN = 26
const CLOSE = 136 // the front strip starts home, the others follow
const CLOSE_LEN = 22

const TILE = { x: 34, y: -84, w: 112, h: 112 }
const MID: Vec = [TILE.x + TILE.w / 2, TILE.y + TILE.h / 2] // the logo's shapes are thrown from here
const THROW = 36 // the first logo shape leaves the middle
const THROW_GAP = 6
const LOGO_GONE = 128 // the shapes shrink away, last first
const SETTLED = THROW + THROW_GAP * 2 + 16

// one swatch strip: white card, its colour block at the free end, a label line under it
const strip = (fill: Shape['fill']): ReadonlyArray<Shape> => {
  const { x, y, w, h } = STRIP
  return [
    { d: rect(x, y, w, h, 12), fill: 'white', depth: 0.4 },
    { d: poly([[x, y], [x + w, y], [x + w, y + 64], [x, y + 64]], [12, 12, 0, 0]), fill },
    { d: line([x + 12, y + 84], [x + w - 16, y + 84]) },
  ]
}

const swatch = ([fill, turn]: (typeof FAN)[number], i: number): Layer => {
  const order = FAN.length - 1 - i // front strip goes home first
  return {
    parent: 'board',
    a: RIVET,
    p: RIVET,
    r: turn ? outAndBack(0, turn, OPEN + i * OPEN_GAP, OPEN_LEN, CLOSE + order * 4, CLOSE_LEN) : 0,
    shapes: strip(fill),
  }
}

// the logo's three shapes, each drawn about the tile's middle and thrown to its spot
const LOGO: ReadonlyArray<readonly [Vec, Shape]> = [
  [[0, -26], { d: poly([[MID[0], MID[1] - 18], [MID[0] + 20, MID[1] + 15], [MID[0] - 20, MID[1] + 15]], 4), fill: 'gold', depth: 0.5 }],
  [[-27, 22], { d: ellipse(MID[0], MID[1], 16), fill: 'main', depth: 0.5 }],
  [[27, 22], { d: rect(MID[0] - 15, MID[1] - 15, 30, 30, 6), fill: 'deep', depth: 0.5 }],
]
const mark = ([to, shape]: (typeof LOGO)[number], i: number): Layer => {
  const t = THROW + i * THROW_GAP
  return { parent: 'board', a: MID, p: MID, m: { p: spring(to, t, 0.6) }, s: popScale(t, LOGO_GONE + (LOGO.length - 1 - i) * 3), shapes: [shape] }
}

const brandKit: Icon = {
  name: 'brand-kit',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [260, 250], s: [94, 94], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-170, -124, 340, 248, 26), fill: 'white', depth: 1 },
        { d: line([-138, -94], [-60, -94]), line: 7, round: true },
        { d: rect(TILE.x, TILE.y, TILE.w, TILE.h, 20), fill: 'tint', depth: 0.3 },
        { d: line([TILE.x, 62], [TILE.x + TILE.w, 62]) },
        { d: line([TILE.x, 86], [TILE.x + 64, 86]) },
      ],
    },
    ...FAN.map(swatch),
    { parent: 'board', shapes: [{ d: ellipse(RIVET[0], RIVET[1], 9), fill: 'grey', depth: 0.6 }] },
    ...LOGO.map(mark),
    glow('root', [178, -150], 22, popIn(SETTLED, LOGO_GONE - 8)),
    glow('root', [-200, -170], 15, popIn(SETTLED + 6, LOGO_GONE - 2)),
  ],
}

export default brandKit
