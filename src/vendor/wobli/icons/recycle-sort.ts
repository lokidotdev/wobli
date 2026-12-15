// Recycle Sort
import { line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// Three recycling bins stand in a row, each labelled with what it takes: paper, bottles, cans. A sheet of paper appears
// over the first and drops in, the bin taking the landing; then a bottle drops into the green one and a can into the gold
// one. After the hold everything has gone in and the row is ready for the next round.
type Kind = 'paper' | 'bottle' | 'can'
const BINS: ReadonlyArray<{ x: number; fill: Shape['fill']; kind: Kind }> = [
  { x: -118, fill: 'main', kind: 'paper' },
  { x: 0, fill: 'ok', kind: 'bottle' },
  { x: 118, fill: 'gold', kind: 'can' },
]
const BIN = { w: 100, top: -30, bottom: 110 }
const DROPS = [14, 44, 74] // each item appears over its bin
const APPEAR = 8 // frames to pop in
const FALL = 14 // frames to drop in
const FROM = -150 // where the item hangs before it drops
const DEPTH = 230 // how far it drops

// each item drawn about its own centre, k its size
const item = (kind: Kind, x: number, y: number, k: number): ReadonlyArray<Shape> => {
  if (kind === 'paper')
    return [
      { d: rect(x - 30 * k, y - 40 * k, 60 * k, 80 * k, 6 * k), fill: 'white', depth: 0.3 },
      ...[-16, 0, 16].map((dy): Shape => ({ d: line([x - 16 * k, y + dy * k], [x + 16 * k, y + dy * k]), line: Math.max(3, 4 * k), round: true })),
    ]
  if (kind === 'bottle')
    return [
      { d: rect(x - 12 * k, y - 50 * k, 24 * k, 22 * k, 5 * k), fill: 'ok', depth: 0.3 },
      { d: rect(x - 24 * k, y - 32 * k, 48 * k, 82 * k, 16 * k), fill: 'ok', depth: 0.4 },
      { d: rect(x - 24 * k, y - 4 * k, 48 * k, 26 * k, 0), fill: 'white', line: Math.max(3, 4 * k) },
    ]
  return [
    { d: rect(x - 28 * k, y - 40 * k, 56 * k, 80 * k, 10 * k), fill: 'grey', depth: 0.4 },
    { d: rect(x - 28 * k, y - 18 * k, 56 * k, 36 * k, 0), fill: 'gold', line: Math.max(3, 4 * k) },
  ]
}

const bin = ({ x, fill, kind }: (typeof BINS)[number], i: number): Layer => ({
  parent: 'face',
  m: hit(DROPS[i] + APPEAR + FALL - 3, [0, 7], 0.5),
  shapes: [
    { d: rect(x - BIN.w / 2 + 6, BIN.top, BIN.w - 12, BIN.bottom - BIN.top, 16), fill, depth: 1 },
    { d: pill(x - BIN.w / 2, BIN.top - 14, BIN.w, 22), fill, depth: 0.5 },
    { d: rect(x - 32, BIN.top + 34, 64, 64, 14), fill: 'white', depth: 0.2 },
    ...item(kind, x, BIN.top + 66, 0.42),
  ],
})

const drop = ({ x, kind }: (typeof BINS)[number], i: number): Layer => {
  const t = DROPS[i]
  const c: Vec = [x, FROM]
  return {
    parent: 'face',
    clip: 'above',
    a: c,
    p: c,
    s: [[t, [0, 0], SOFT], [t + APPEAR, [100, 100]]],
    m: { p: [[t + APPEAR, [0, 0], IN], [t + APPEAR + FALL, [0, DEPTH]]] },
    ip: t,
    op: t + APPEAR + FALL + 1,
    shapes: item(kind, x, FROM, 1),
  }
}

const recycleSort: Icon = {
  name: 'recycle-sort',
  frames: 180,
  still: DROPS[2] + APPEAR,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 270], s: [106, 106], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // only what is still above the lids shows
    { id: 'above', parent: 'face', shapes: [{ d: rect(-260, -400, 520, 400 + BIN.top - 14), line: false }] },
    ...BINS.map(drop),
    ...BINS.map(bin),
    glow('root', [170, -170], 22, popIn(DROPS[2] + APPEAR + FALL, 150)),
    glow('root', [-190, -40], 15, popIn(DROPS[2] + APPEAR + FALL + 6, 156)),
  ],
}

export default recycleSort
