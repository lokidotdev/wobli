// Highlighter Notes
import { line, pill, poly, rect } from '../engine.ts'
import { EASY, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, facePoint, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Track, Vec } from '../engine.ts'

// A page of notes lies on the table with a highlighter resting beside it. The highlighter comes down onto the second line
// and sweeps along it, the gold mark growing under its tip; it lifts, drops onto the fourth line and sweeps that one too,
// then goes back to rest and a sparkle lands. After the hold the marks wipe away, the last one first.
const PAGE = { x: -150, y: -170, w: 300, h: 330 }
const LINES = [-96, -52, -8, 36, 80]
const ENDS = [110, 92, 120, 70, 100]
const MARKED = [1, 3] // the lines that get highlighted
const LEFT = PAGE.x + 26
const REST: Vec = [150, 196] // where the pen rests, on the face

const DOWN = 8 // the pen sets off for the first line
const REACH = 14
const SWEEP = 22
const HOP = 10 // from the end of one line to the start of the next
const START = (k: number) => DOWN + REACH + k * (SWEEP + HOP)
const DONE = START(MARKED.length - 1) + SWEEP
const RESTED = DONE + 16
const WIPE = 138 // the marks wipe away, last first
const WIPE_LEN = 12

// the pen tip's path, as moves from rest, in the untilted root so the pen stays upright
const HOME = facePoint(...REST)
const along = (x: number, y: number): Vec => {
  const [px, py] = facePoint(x, y)
  return [px - HOME[0], py - HOME[1]]
}
const PEN: Track<Vec> = [
  [DOWN, [0, 0], SOFT],
  ...MARKED.flatMap((j, k): ReadonlyArray<Key<Vec>> => [
    [START(k), along(LEFT, LINES[j]), EASY],
    [START(k) + SWEEP, along(ENDS[j], LINES[j]), k === MARKED.length - 1 ? SOFT : EASY],
  ]),
  [RESTED, [0, 0]],
]

const mark = (j: number, k: number): Layer => {
  const a: Vec = [LEFT - 10, LINES[j]]
  return {
    parent: 'page',
    a,
    p: a,
    s: outAndBack<Vec>([0, 100], [100, 100], START(k), SWEEP, WIPE + (MARKED.length - 1 - k) * 6, WIPE_LEN),
    shapes: [{ d: pill(LEFT - 10, LINES[j] - 15, ENDS[j] - LEFT + 20, 30), fill: 'gold', depth: 0.15 }],
  }
}

const highlighterNotes: Icon = {
  name: 'highlighter-notes',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [226, 270], s: [90, 90], shapes: [] },
    {
      id: 'page',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(PAGE.x, PAGE.y, PAGE.w, PAGE.h, 16), fill: 'white', depth: 0.6 },
        { d: rect(PAGE.x + 26, PAGE.y + 24, 130, 26, 8), fill: 'deep', depth: 0.2 },
      ],
    },
    ...MARKED.map(mark),
    { parent: 'page', shapes: LINES.map((y, i) => ({ d: line([LEFT, y], [ENDS[i], y]), round: true })) },
    // the highlighter, tip down, leaning back; its cap trails the body a beat
    {
      id: 'pen',
      parent: 'root',
      a: [0, 0],
      p: HOME,
      r: 20,
      m: { p: PEN },
      shapes: [
        { d: poly([[-10, 0], [10, -6], [14, -24], [-14, -24]], 3), fill: 'gold', depth: 0.4 },
        { d: rect(-18, -44, 36, 22, 5), fill: 'deep', depth: 0.5 },
        { d: rect(-20, -150, 40, 108, 12), fill: 'main', depth: 0.8 },
      ],
    },
    { parent: 'pen', a: [0, -150], p: [0, -150], m: { r: outAndBack(0, -8, DOWN + 4, REACH, RESTED - 10, 12) }, shapes: [{ d: rect(-22, -194, 44, 50, 12), fill: 'white', depth: 0.8 }] },
    glow('root', [170, -180], 24, popIn(DONE + 2, WIPE - 10)),
    glow('root', [-196, 100], 15, popIn(DONE + 8, WIPE - 6)),
  ],
}

export default highlighterNotes
