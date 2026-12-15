// Interest Growth
import { ellipse, line, poly, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// Three stacks of gold coins on a savings tray, each taller than the last. The coins pop on one by one, stack after stack, then
// a green growth line draws up over their tops to an arrowhead and a percent badge pops on, with a sparkle. After the hold the
// line and badge go and the coins pop off again, top first.
const STACKS = [2, 4, 6] // coins in each stack
const STACK_X = [-110, 0, 110]
const BASE = 96 // the tray's top: the lowest coin sits on it
const COIN = { w: 86, h: 22, step: 26 }
const GROW = 8 // the first coin pops on
const GAP = 3 // between coins
const ORDER = STACKS.flatMap((n, i) => Array.from({ length: n }, (_, k) => [i, k] as const))
const STACKED = GROW + GAP * ORDER.length
const DRAW = STACKED + 2 // the growth line draws
const DRAW_LEN = 20
const DRAWN = DRAW + DRAW_LEN
const UNDO = 116 // the line and badge go, then the coins come off
const OFF = UNDO + 10
const OFF_GAP = 2

const coinY = (k: number) => BASE - 14 - k * COIN.step
const top = (i: number): Vec => [STACK_X[i], coinY(STACKS[i] - 1) - 34]
const LINE_PTS: ReadonlyArray<Vec> = [[-170, 40], top(0), top(1), top(2)]
const TIP = top(2)
const TRIM: Track<number> = [[DRAW, 0, EASY], [DRAWN, 1, 0], [UNDO, 1, IN], [UNDO + 14, 0]]

const coin = (i: number, k: number, n: number): Layer => {
  const [x, y] = [STACK_X[i], coinY(k)]
  return {
    parent: 'tray',
    a: [x, y],
    p: [x, y],
    s: popScale(GROW + n * GAP, OFF + (ORDER.length - 1 - n) * OFF_GAP),
    shapes: [
      { d: rect(x - COIN.w / 2, y - COIN.h / 2, COIN.w, COIN.h, COIN.h / 2), fill: 'gold', depth: 0.5 },
      { d: line([x - 22, y], [x + 22, y]), line: 4, round: true },
    ],
  }
}

const badge = (): ReadonlyArray<Shape> => {
  const [x, y] = [-130, -150]
  return [
    { d: ellipse(x, y, 34), fill: 'ok', depth: 0.6 },
    { d: line([x + 13, y - 15], [x - 13, y + 15]), line: 6, round: true },
    { d: ellipse(x - 11, y - 10, 6), fill: 'white' },
    { d: ellipse(x + 11, y + 10, 6), fill: 'white' },
  ]
}

const interestGrowth: Icon = {
  name: 'interest-growth',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], s: [96, 96], shapes: [] },
    { id: 'tray', parent: 'root', tilt: FACE, shapes: [{ d: rect(-180, BASE, 360, 44, 18), fill: 'deep', depth: 1 }] },
    ...ORDER.map(([i, k], n) => coin(i, k, n)),
    { parent: 'tray', shapes: [{ d: line(...LINE_PTS), line: 9, round: true, trim: TRIM }] },
    {
      parent: 'tray',
      a: TIP,
      p: TIP,
      m: popIn(DRAWN - 2, UNDO),
      shapes: [{ d: poly([[TIP[0] + 30, TIP[1] - 26], [TIP[0] + 6, TIP[1] + 20], [TIP[0] - 18, TIP[1] - 8]], 3), fill: 'ok', depth: 0.5 }],
    },
    { parent: 'tray', a: [-130, -150], p: [-130, -150], m: popIn(DRAWN, UNDO), shapes: badge() },
    glow('root', [190, -190], 22, popIn(DRAWN + 4, UNDO - 8)),
    glow('root', [-210, 20], 15, popIn(DRAWN + 10, UNDO - 2)),
  ],
}

export default interestGrowth
