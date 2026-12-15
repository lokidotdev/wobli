// Pen Tool
import { ellipse, line, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A design canvas with the pen tool resting on a first anchor. Its handle pulls out, then the pen draws a smooth curve across
// the canvas, the line following its nib, and sets a second anchor whose handle swings out too, with a sparkle. After the hold
// the handles fold away, the curve undraws back along itself and the pen returns to the first anchor.
const A: Vec = [-130, 70]
const C1: Vec = [-120, -110]
const C2: Vec = [110, 150]
const B: Vec = [130, -50]
const HANDLE_A = 8 // the first handle pulls out
const DRAW = 22 // the curve draws
const DRAW_LEN = 36
const DRAWN = DRAW + DRAW_LEN
const HANDLE_B = DRAWN // the second anchor and its handle
const FOLD = 126 // the handles fold away
const UNDRAW = FOLD + 10
const UNDRAW_LEN = 30

const lerp = (p: Vec, q: Vec, u: number): Vec => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]
// the curve from A cut at u, as one cubic so every key shares its commands
const part = (u: number): { d: string; end: Vec } => {
  const [ab, bc, cd] = [lerp(A, C1, u), lerp(C1, C2, u), lerp(C2, B, u)]
  const [abc, bcd] = [lerp(ab, bc, u), lerp(bc, cd, u)]
  const end = lerp(abc, bcd, u)
  return { d: `M${A[0]} ${A[1]}C${ab[0]} ${ab[1]} ${abc[0]} ${abc[1]} ${end[0]} ${end[1]}`, end }
}
const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u))
// the amount drawn at frame f
const drawn = (f: number) => (f <= DRAW ? 0 : f < DRAWN ? ease((f - DRAW) / DRAW_LEN) : f <= UNDRAW ? 1 : f < UNDRAW + UNDRAW_LEN ? ease(1 - (f - UNDRAW) / UNDRAW_LEN) : 0)
const FRAMES = Array.from({ length: 91 }, (_, k) => k * 2)
const CURVE: Track<string> = FRAMES.map((f): Key<string> => [f, part(Math.max(0.002, drawn(f))).d, 0])
const NIB: Track<Vec> = FRAMES.map((f): Key<Vec> => [f, part(drawn(f)).end, 0])

const anchor = ([x, y]: Vec): Shape => ({ d: rect(x - 11, y - 11, 22, 22, 3), fill: 'white', depth: 0.4 })
// a handle through an anchor: it points toward the curve's control point, drawn shorter than the real pull, and mirrors back
const handle = (at: Vec, ctrl: Vec, t: number): Layer => {
  const to = lerp(at, ctrl, 0.42)
  const far: Vec = [at[0] - (to[0] - at[0]), at[1] - (to[1] - at[1])]
  return {
    parent: 'canvas',
    a: at,
    p: at,
    s: popScale(t, FOLD),
    shapes: [
      { d: line(far, to), line: 4 },
      { d: ellipse(to[0], to[1], 9), fill: 'main', depth: 0.3 },
      { d: ellipse(far[0], far[1], 9), fill: 'main', depth: 0.3 },
    ],
  }
}

// the pen nib about its tip at 0 0, leaning over
const pen = (): ReadonlyArray<Shape> => [
  { d: poly([[0, 0], [-20, -44], [0, -60], [20, -44]], [2, 6, 6, 6]), fill: 'white', depth: 0.5 },
  { d: line([0, -4], [0, -34]), line: 4 },
  { d: rect(-20, -86, 40, 30, 8), fill: 'deep', depth: 0.6 },
]

const penTool: Icon = {
  name: 'pen-tool',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    { id: 'canvas', parent: 'root', tilt: FACE, shapes: [{ d: rect(-190, -160, 380, 300, 28), fill: 'white', depth: 1 }] },
    handle(A, C1, HANDLE_A),
    { parent: 'canvas', shapes: [{ d: CURVE, line: 8, round: true }] },
    handle(B, C2, HANDLE_B),
    { parent: 'canvas', shapes: [anchor(A)] },
    { parent: 'canvas', a: B, p: B, s: popScale(HANDLE_B - 2, UNDRAW - 6), shapes: [anchor(B)] },
    { parent: 'canvas', p: NIB, r: outAndBack(-24, -34, DRAW, 10, UNDRAW + UNDRAW_LEN - 10, 10), shapes: pen() },
    glow('root', [210, -190], 22, popIn(HANDLE_B + 4, FOLD - 8)),
    glow('root', [-210, -110], 15, popIn(HANDLE_B + 10, FOLD - 2)),
  ],
}

export default penTool
