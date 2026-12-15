// Snapshot Backup
import { ellipse, rect, star } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, LINE, checkBadge, dbTier, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A camera hangs over a database. It takes a picture: it dips, its flash bursts white, and a snapshot of the database slides
// out of it and drops onto a stack at the side. It shoots twice, the second card landing on the first, and a check pops on
// the stack with a sparkle. After the hold the cards lift off the stack last first and slide back into the camera.
const DB_AT: Vec = [-92, 40]
const TIERS = [-46, 4, 54] // top of each tier's cap, top to bottom
const CAM: Vec = [-92, -150]
const STACK: Vec = [128, 70] // the bottom card's centre
const CARD = { w: 116, h: 128 }
const LIFT = 16 // each card sits this much higher than the one under it

const SHOTS = [16, 52]
const SLIDE = 22
const landAt = (i: number) => SHOTS[i] + 6 + SLIDE
const READY = landAt(SHOTS.length - 1) + 6
const CLEAR = 124 // the check goes
const homeAt = (i: number) => CLEAR + 6 + (SHOTS.length - 1 - i) * 10

// a snapshot: a white card with a small database drawn on it
const card = (): ReadonlyArray<Shape> => [
  { d: rect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 14), fill: 'white', depth: 0.6 },
  { d: rect(-CARD.w / 2 + 12, -CARD.h / 2 + 12, CARD.w - 24, CARD.h - 40, 10), fill: 'tint', depth: 0.1 },
  ...[18, 0, -18].map((y): Shape => ({ d: ellipse(0, y - 8, 26, 10), fill: 'main', depth: 0.6 })),
]

const snapshot = (i: number): Layer => {
  const to: Vec = [STACK[0], STACK[1] - i * LIFT]
  const from: Vec = [CAM[0] + 40, CAM[1] + 10]
  const path: Track<Vec> = [
    [SHOTS[i] + 6, from, SNAP, [[80, -60], [0, -60]]],
    [landAt(i), to, 0],
    [homeAt(i), to, SNAP, [[0, -60], [80, -60]]],
    [homeAt(i) + SLIDE, from],
  ]
  return { parent: 'root', p: path, s: popScale(SHOTS[i] + 4, homeAt(i) + SLIDE - 10), shapes: card() }
}

// the flash: a white burst at the lens that pops and shrinks away
const LENS: Vec = [CAM[0], CAM[1] + 6]
const FLASH: Track<Vec> = SHOTS.flatMap((t) => outAndBack<Vec>([0, 0], [100, 100], t, 3, t + 6, 8))

const BADGE: Vec = [STACK[0] + CARD.w / 2 - 4, STACK[1] - CARD.h / 2 - LIFT]

const snapshotBackup: Icon = {
  name: 'snapshot-backup',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [94, 94], shapes: [] },
    // the database: tiers drawn bottom first
    ...[2, 1, 0].map((i): Layer => ({ parent: 'root', p: DB_AT, shapes: dbTier(TIERS[i], i === 0) })),
    // the flash bursts out from behind the camera
    { parent: 'root', a: LENS, p: LENS, s: FLASH, shapes: [{ d: star(LENS[0], LENS[1], 124, 0.6, 12), fill: 'paper', depth: 0.2 }] },
    {
      parent: 'root',
      a: CAM,
      p: CAM,
      m: SHOTS.map((t) => hit(t, [0, 8], 0.5)),
      shapes: [
        { d: rect(CAM[0] - 28, CAM[1] - 54, 44, 20, 8), fill: 'deep', depth: 0.6 },
        { d: rect(CAM[0] - 70, CAM[1] - 40, 140, 82, 20), fill: 'deep', depth: 1 },
        { d: ellipse(LENS[0], LENS[1], 30), fill: 'white', depth: 0.4 },
        { d: ellipse(LENS[0], LENS[1], 15), fill: 'ink' },
        { d: ellipse(CAM[0] + 46, CAM[1] - 22, 7), fill: 'gold', line: 4 },
      ],
    },
    ...SHOTS.map((_, i) => snapshot(i)),
    { parent: 'root', a: BADGE, p: BADGE, s: popScale(READY, CLEAR), shapes: checkBadge(BADGE, 28) },
    glow('root', [-210, -60], 18, popIn(READY + 4, CLEAR - 8)),
    glow('root', [200, -110], 14, popIn(READY + 10, CLEAR - 2)),
  ],
}

export default snapshotBackup
