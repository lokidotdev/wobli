// Shared Whiteboard
import { ellipse, line, poly, rect } from '../engine.ts'
import { IN, OUT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A whiteboard with two collaborators on it. Sticky notes slap onto the board one after another, each settling from a
// little large; then arrows draw from note to note and their heads pop on. After a hold the arrows draw back and the notes
// peel away, last first.
const BOARD = { x: -186, y: -136, w: 372, h: 272 }
const NOTE = 82
const NOTES: ReadonlyArray<{ c: Vec; fill: Shape['fill']; r: number }> = [
  { c: [-104, -40], fill: 'gold', r: -6 },
  { c: [8, 40], fill: 'tint', r: 4 },
  { c: [108, -10], fill: 'ok', r: -3 },
]
const SLAP = 8 // the first note lands
const STEP = 14
const DRAW = SLAP + STEP * 2 + 18 // the first arrow draws
const DRAW_LEN = 16
const DRAW_STEP = 18
const PEEL = 136 // the last note starts to go
const UNDRAW = PEEL - 26
const landed = (i: number) => SLAP + i * STEP

// a note slaps on: grows out of nothing to a little large, settles to size; peels away by shrinking, last first
const noteScale = (i: number): Track<Vec> => {
  const t = landed(i)
  const out = PEEL + (NOTES.length - 1 - i) * 6
  return [[t - 8, [0, 0], OUT], [t - 2, [124, 124], IN], [t + 4, [100, 100], 0], [out, [100, 100], IN], [out + 14, [0, 0]]]
}
const note = ({ c, fill, r }: (typeof NOTES)[number], i: number): Layer => {
  const [x, y] = [c[0] - NOTE / 2, c[1] - NOTE / 2]
  return {
    parent: 'face',
    a: c,
    p: c,
    r,
    s: noteScale(i),
    shapes: [
      { d: poly([[x, y], [x + NOTE, y], [x + NOTE, y + NOTE - 20], [x + NOTE - 20, y + NOTE], [x, y + NOTE]], [6, 6, 2, 2, 6]), fill, depth: 0.35 },
      { d: poly([[x + NOTE, y + NOTE - 20], [x + NOTE - 20, y + NOTE - 20], [x + NOTE - 20, y + NOTE]], 2), fill: 'white', depth: 0.1 },
      { d: line([x + 14, y + 24], [x + NOTE - 16, y + 24]), line: 5, round: true },
      { d: line([x + 14, y + 44], [x + NOTE - 34, y + 44]), line: 5, round: true },
    ],
  }
}

// an arrow from one note's edge to the next, its head popping on as the line arrives
const ARROWS: ReadonlyArray<readonly [Vec, Vec]> = [
  [[-72, 12], [-34, 36]],
  [[52, 40], [70, 26]],
]
const arrowHead = ([a, b]: readonly [Vec, Vec]): string => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
  const [nx, ny] = [-uy, ux]
  return poly([[b[0] + ux * 12, b[1] + uy * 12], [b[0] - ux * 8 + nx * 12, b[1] - uy * 8 + ny * 12], [b[0] - ux * 8 - nx * 12, b[1] - uy * 8 - ny * 12]], 2)
}
const arrow = (ab: readonly [Vec, Vec], k: number): ReadonlyArray<Layer> => {
  const t = DRAW + k * DRAW_STEP
  const back = UNDRAW + (ARROWS.length - 1 - k) * 8
  const [a, b] = ab
  const mid: Vec = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.3, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.3]
  return [
    { parent: 'face', shapes: [{ d: `M${a[0]} ${a[1]}Q${mid[0]} ${mid[1]} ${b[0]} ${b[1]}`, line: 6, round: true, trim: outAndBack(0, 1, t, DRAW_LEN, back + 6, 12) }] },
    { parent: 'face', a: b, p: b, s: popScale(t + DRAW_LEN - 4, back), shapes: [{ d: arrowHead([mid, b]), fill: 'ink', line: false }] },
  ]
}

const sharedWhiteboard: Icon = {
  name: 'shared-whiteboard',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 26), fill: 'white', depth: 1 },
        // two collaborators in the corner
        { d: ellipse(BOARD.x + BOARD.w - 70, BOARD.y + 30, 17), fill: 'main', depth: 0.3 },
        { d: ellipse(BOARD.x + BOARD.w - 40, BOARD.y + 30, 17), fill: 'hot', depth: 0.3 },
      ],
    },
    ...NOTES.map(note),
    ...ARROWS.flatMap(arrow),
    glow('root', [-170, -170], 20, popIn(DRAW + DRAW_STEP + DRAW_LEN, UNDRAW - 16)),
    glow('root', [180, 110], 14, popIn(DRAW + DRAW_STEP + DRAW_LEN + 6, UNDRAW - 10)),
  ],
}

export default sharedWhiteboard
