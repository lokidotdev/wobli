// Coding for Kids
import { ellipse, poly, rect, star } from '../engine.ts'
import { SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A coding board lies on the table: a little grid with a robot on its start square and a star on the goal, and three arrow
// blocks waiting in the tray below. The blocks slide up into the program bar one after another. Then the program runs:
// each block swells as its step plays and the robot hops one square for it, right, right, up, and the star lifts
// off the goal square over its head, swelling. After the hold the robot slides home and the blocks drop back into the
// tray, last first.
const TILE = 74
const GRID = { x: -116, y: -164 } // the top left tile's corner
const tileMid = (c: number, r: number): Vec => [GRID.x + c * (TILE + 6) + TILE / 2, GRID.y + r * (TILE + 6) + TILE / 2]
const START = tileMid(0, 1)
const PATH: ReadonlyArray<Vec> = [tileMid(1, 1), tileMid(2, 1), tileMid(2, 0)]
const GOAL = PATH[PATH.length - 1]
const BAR_Y = 50 // the program bar's top
const SLOTS = [-92, 0, 92]
const TRAY = 96 // how far below its slot each block waits
const TURNS = [0, 0, -90] // each block's arrow: right, right, up

const SNAP_AT = 8 // the first block slides up
const SNAP_GAP = 10
const SNAP_LEN = 16
const RUN = SNAP_AT + SNAP_GAP * 2 + SNAP_LEN + 6 // the program starts
const STEP = 14
const STEP_AT = (i: number) => RUN + i * STEP
const ARRIVE = STEP_AT(PATH.length - 1) + 10
const HOME = 134 // the robot slides back
const HOME_LEN = 22
const DROP = HOME + 6 // the blocks drop back into the tray, last first
const DROP_GAP = 6

// the robot's walk: a move per block, each with a little hop
const rel = ([x, y]: Vec): Vec => [x - START[0], y - START[1]]
const WALK: Track<Vec> = [
  ...PATH.flatMap((to, i): ReadonlyArray<Key<Vec>> => [
    [STEP_AT(i), rel(i ? PATH[i - 1] : START), SOFT],
    [STEP_AT(i) + 10, rel(to), 0],
  ]),
  [HOME, rel(GOAL), SOFT],
  [HOME + HOME_LEN, [0, 0]],
]
const HOPS: Track<Vec> = PATH.flatMap((_, i) => outAndBack<Vec>([0, 0], [0, -18], STEP_AT(i), 5, STEP_AT(i) + 5, 5))

const ARROW = (x: number, y: number) => poly([[x - 20, y - 7], [x + 2, y - 7], [x + 2, y - 17], [x + 22, y], [x + 2, y + 17], [x + 2, y + 7], [x - 20, y + 7]], 2)

const block = (i: number): Layer => {
  const c: Vec = [SLOTS[i], BAR_Y + 36]
  return {
    id: `block${i}`,
    parent: 'board',
    a: c,
    p: c,
    m: [
      { p: outAndBack<Vec>([0, TRAY], [0, 0], SNAP_AT + i * SNAP_GAP, SNAP_LEN, DROP + (2 - i) * DROP_GAP, SNAP_LEN) },
      { s: outAndBack<Vec>([100, 100], [114, 114], STEP_AT(i) - 2, 5, STEP_AT(i) + 6, 6) },
    ],
    shapes: [{ d: rect(c[0] - 40, c[1] - 28, 80, 56, 12), fill: i === 2 ? 'gold' : 'main', depth: 0.6 }],
  }
}

const codingForKids: Icon = {
  name: 'coding-for-kids',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], s: [92, 92], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-150, -190, 300, 400, 30), fill: 'white', depth: 1 },
        ...[0, 1, 2].flatMap((c) => [0, 1].map((r): Shape => ({ d: rect(...tileMid(c, r).map((v) => v - TILE / 2) as [number, number], TILE, TILE, 12), fill: 'tint', depth: 0.2 }))),
        { d: rect(-140, BAR_Y, 280, 72, 18), fill: 'deep', depth: 0.3 },
      ],
    },
    ...[0, 1, 2].map(block),
    ...[0, 1, 2].map((i): Layer => ({ parent: `block${i}`, a: [SLOTS[i], BAR_Y + 36], p: [SLOTS[i], BAR_Y + 36], r: TURNS[i], shapes: [{ d: ARROW(SLOTS[i], BAR_Y + 36), fill: 'white', line: 4 }] })),
    // the robot: a round body with two eyes and an antenna
    {
      parent: 'board',
      a: START,
      p: START,
      m: [{ p: WALK }, { p: HOPS }],
      shapes: [
        { d: rect(START[0] - 3, START[1] - 42, 6, 16, 2), fill: 'ink', line: false },
        { d: ellipse(START[0], START[1] - 44, 6), fill: 'gold', line: 3 },
        { d: rect(START[0] - 26, START[1] - 28, 52, 50, 16), fill: 'main', depth: 0.8 },
        ...[-10, 10].map((dx): Shape => ({ d: ellipse(START[0] + dx, START[1] - 6, 5), fill: 'ink', line: false })),
      ],
    },
    // the goal star: lifts off its square as the robot hops on and hangs over it, swelling, until the robot has gone home
    {
      parent: 'board',
      a: GOAL,
      p: GOAL,
      m: { p: outAndBack<Vec>([0, 0], [0, -66], ARRIVE - 10, 12, HOME + 6, 12) },
      s: outAndBack<Vec>([100, 100], [124, 124], ARRIVE - 4, 8, HOME, 10),
      shapes: [{ d: star(GOAL[0], GOAL[1], 28, 0.48, 5, 3), fill: 'gold', depth: 0.5 }],
    },
    glow('root', [170, -190], 24, popIn(ARRIVE + 2, HOME - 10)),
    glow('root', [-196, 0], 15, popIn(ARRIVE + 8, HOME - 6)),
  ],
}

export default codingForKids
