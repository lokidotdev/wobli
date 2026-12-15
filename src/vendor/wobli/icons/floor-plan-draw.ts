// Floor Plan Draw
import { arc, ellipse, line, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track } from '../engine.ts'

// A blank blueprint sheet. The outer walls draw themselves round the plan, then the inner walls one after another, and the
// door swings pop into their gaps; the furniture pops into the rooms and a sparkle answers the last piece. After the hold the
// furniture goes and the walls erase themselves back to the blank sheet, last drawn first gone.
const OUTER = 6 // the outer walls start drawing
const OUTER_LEN = 28
const INNER = [OUTER + OUTER_LEN, OUTER + OUTER_LEN + 8, OUTER + OUTER_LEN + 16] // each inner wall starts
const INNER_LEN = 12
const DOORS = INNER[2] + INNER_LEN + 2
const FURNISH = DOORS + 6 // the first piece pops in
const FURNISH_GAP = 6
const LAST = FURNISH + FURNISH_GAP * 2
const CLEAR = 128 // the furniture goes
const ERASE = 140 // the walls erase, inner first
const ERASE_LEN = 14

const drawn = (t: number, len: number, back: number, blen: number): Track<number> => [[t, 0, EASY], [t + len, 1, 0], [back, 1, IN], [back + blen, 0]]
const wall = (d: string, trim: Track<number>): Shape => ({ d, line: 12, trim })

// the walls: the outline round the plan, then the inner walls, each with a gap left for its door
const OUTLINE = line([-110, -110], [130, -110], [130, 110], [-130, 110], [-130, -110], [-60, -110])
const INNER_WALLS = [line([10, -110], [10, -40]), line([-130, 10], [-40, 10]), line([10, 10], [130, 10])]

// a door swing: the leaf and the quarter arc it sweeps, hinged at x y
const door = (x: number, y: number, from: number): ReadonlyArray<Shape> => [{ d: arc(x, y, 34, from, from + 90), line: 4 }, { d: line([x, y], [x + 34 * Math.cos((from * Math.PI) / 180), y + 34 * Math.sin((from * Math.PI) / 180)]), line: 4 }]
const DOOR_SPOTS: ReadonlyArray<readonly [number, number, number]> = [[-60, -110, 90], [10, -40, 90], [-40, 10, 0]]

const FURNITURE: ReadonlyArray<readonly [number, number, ReadonlyArray<Shape>]> = [
  [70, -60, [{ d: rect(36, -94, 70, 68, 8), fill: 'main', depth: 0.5 }, { d: rect(44, -88, 54, 18, 5), fill: 'white', depth: 0.3 }]],
  [-86, 60, [{ d: rect(-118, 38, 68, 28, 8), fill: 'gold', depth: 0.5 }, { d: rect(-118, 30, 68, 14, 6), fill: 'gold', depth: 0.4 }]],
  [70, 60, [{ d: ellipse(70, 60, 26), fill: 'ok', depth: 0.5 }]],
]
const piece = ([x, y, shapes]: (typeof FURNITURE)[number], i: number): Layer => ({
  parent: 'sheet',
  a: [x, y],
  p: [x, y],
  m: popIn(FURNISH + i * FURNISH_GAP, CLEAR + (FURNITURE.length - 1 - i) * 3),
  shapes,
})

const floorPlanDraw: Icon = {
  name: 'floor-plan-draw',
  frames: 180,
  still: 110,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], shapes: [] },
    {
      id: 'sheet',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-170, -150, 340, 300, 24), fill: 'tint', depth: 1 },
        { d: line([-150, 134], [-90, 134]), line: 4 },
        wall(OUTLINE, drawn(OUTER, OUTER_LEN, ERASE + 12, ERASE_LEN)),
        ...INNER_WALLS.map((d, i) => wall(d, drawn(INNER[i], INNER_LEN, ERASE + (INNER_WALLS.length - 1 - i) * 4, ERASE_LEN - 4))),
      ],
    },
    ...DOOR_SPOTS.map(([x, y, from], i): Layer => ({ parent: 'sheet', a: [x, y], p: [x, y], m: popIn(DOORS + i * 3, ERASE - 6), shapes: door(x, y, from) })),
    ...FURNITURE.map(piece),
    glow('root', [180, -160], 22, popIn(LAST + 2, CLEAR - 8)),
    glow('root', [-200, -80], 15, popIn(LAST + 8, CLEAR - 2)),
  ],
}

export default floorPlanDraw
