// Sold Out
import { line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, numeral, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A ticket board shows how many seats are left. The count ticks down 3, 2, 1, 0 as the last tickets go, a ticket dropping
// off the stack beside it each time; on zero the SOLD OUT stamp slams down across the board, which takes the hit. After the
// hold the stamp lifts away, the tickets come back and the count rolls back to 3.
const BOARD = { x: -180, y: -130, w: 360, h: 240 }
const NUM = { x: -130, y: -70, w: 60, h: 110 }
const STACK: Vec = [80, -10] // the ticket stack's base
const TICKS = [14, 30, 46] // the count steps down
const STAMP = TICKS[2] + 12 // the stamp slams down
const STRIKE = STAMP + 8
const LIFT = 134 // the stamp lifts away
const RESET = LIFT + 16 // the count rolls back, the tickets come back

const digit = (n: number) => numeral(n, NUM.x, NUM.y, NUM.w, NUM.h)
const COUNT: Track<string> = [
  [0, digit(3)],
  ...TICKS.flatMap((t, i): ReadonlyArray<Key<string>> => [[t, digit(3 - i), SOFT], [t + 6, digit(2 - i), 0]]),
  [RESET, digit(0), IN],
  [RESET + 10, digit(3)],
]

// the top ticket on the stack goes with each tick and they all come back at the end
const ticket = (i: number): Shape => {
  const y = STACK[1] - i * 22
  return { d: rect(STACK[0] - 60, y - 40, 120, 60, 10), fill: 'gold', depth: 0.4 }
}

const soldOut: Icon = {
  name: 'sold-out',
  frames: 180,
  still: STRIKE + 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 260], s: [98, 98], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      m: hit(STRIKE, [0, 8], 0.5),
      shapes: [
        { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 28), fill: 'white', depth: 1 },
        { d: rect(NUM.x - 24, NUM.y - 20, NUM.w + 48, NUM.h + 40, 16), fill: 'tint', depth: 0.2 },
        { d: COUNT, line: 12 },
        { d: pill(BOARD.x + 26, BOARD.y + BOARD.h - 40, 140, 14), fill: 'grey', line: 4 },
      ],
    },
    // the stack, top first: each ticket pops away on its tick and back at the end
    ...[0, 1, 2].map((i) => {
      const t = TICKS[2 - i]
      const c: Vec = [STACK[0], STACK[1] - i * 22 - 10]
      return {
        parent: 'board',
        a: c,
        p: c,
        s: [[t - 2, [100, 100], IN], [t + 6, [0, 0], 0], [RESET + i * 3, [0, 0], SOFT], [RESET + i * 3 + 10, [100, 100]]] as Track<Vec>,
        shapes: [ticket(i), { d: line([STACK[0] - 40, c[1]], [STACK[0] + 20, c[1]]), line: 4, round: true }],
      }
    }),
    // the stamp: slams down across the board on IN and lifts away on SOFT
    {
      parent: 'board',
      a: [0, 0],
      p: [0, 0],
      r: -12,
      m: { p: [[STAMP, [40, -130], IN], [STRIKE, [0, 0], 0], [LIFT, [0, 0], SOFT], [LIFT + 16, [40, -130]]] },
      s: [[STAMP - 6, [0, 0], SOFT], [STAMP, [100, 100], 0], [LIFT + 6, [100, 100], IN], [LIFT + 16, [0, 0]]],
      shapes: [
        { d: rect(-170, -44, 340, 88, 14), fill: 'hot', depth: 0.5 },
        { d: rect(-156, -32, 312, 64, 8), line: 5 },
        { d: line([-120, -8], [120, -8]), line: 8, round: true },
        { d: line([-90, 14], [90, 14]), line: 8, round: true },
      ],
    },
    glow('root', [196, -170], 22, popIn(STRIKE + 2, LIFT - 10)),
    glow('root', [-210, 100], 15, popIn(STRIKE + 8, LIFT - 6)),
  ],
}

export default soldOut
