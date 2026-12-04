// Pay in Installments
import { ellipse, line, rect } from '../engine.ts'
import { IN, OUT, POP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, coin, glow, hit, popIn } from '../parts.ts'
import type { Icon, Layer, Vec } from '../engine.ts'

// A big price coin hangs over a payment plan of four empty slots. It swells and splits: four smaller coins burst out of its
// middle and drop, one after another, each into its own slot, which takes it. After a hold they rise back, last first, and
// merge into the one big coin again.
const BIG: Vec = [96, -92]
const PLAN = { x: -170, y: 14, w: 340, h: 112 }
const SLOT_Y = PLAN.y + 52
const SLOTS = [-120, -40, 40, 120]
const SWELL = 14 // the big coin swells
const SPLIT = SWELL + 8 // it splits: the small coins burst out
const STAGGER = 7
const FLY = 24
const BACK = 112 // the last coin starts home
const BACK_LEN = 20
const MERGE = BACK + STAGGER * 3 + BACK_LEN - 4 // the big coin grows back
const land = (i: number) => SPLIT + i * STAGGER + FLY
const home = (i: number) => BACK + (3 - i) * STAGGER

const piece = (i: number): Layer => {
  const slot: Vec = [SLOTS[i], SLOT_Y]
  const out = SPLIT + i * STAGGER
  const lift: Vec = [(SLOTS[i] - BIG[0]) * 0.5, BIG[1] - 40]
  return {
    parent: 'face',
    p: [[out, BIG, SOFT, [[0, 0], [0, -30]]], [land(i), slot, 0], [home(i), slot, IN, [[0, -40], [lift[0] - BIG[0], 0]]], [home(i) + BACK_LEN, BIG]],
    s: [[out - 2, [0, 0], POP], [out + 8, [110, 110], POP], [out + 20, [100, 100], 0], [home(i) + BACK_LEN - 8, [100, 100], IN], [home(i) + BACK_LEN, [0, 0]]],
    shapes: coin(30, 0.5),
  }
}

const payInInstallments: Icon = {
  name: 'pay-in-installments',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [240, 282], s: [108, 108], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the plan: a card of four slots, each taking its coin as it lands
    { parent: 'face', shapes: [{ d: rect(PLAN.x, PLAN.y, PLAN.w, PLAN.h, 26), fill: 'white', depth: 0.8 }, { d: line([PLAN.x + 28, PLAN.y + PLAN.h - 18], [PLAN.x + PLAN.w - 28, PLAN.y + PLAN.h - 18]), line: 4 }] },
    ...SLOTS.map((x, i): Layer => ({ parent: 'face', m: hit(land(i), [0, 6], 0.6), shapes: [{ d: ellipse(x, SLOT_Y, 32), fill: 'tint', depth: 0.25 }] })),
    // the big coin: swells, splits away, grows back once the pieces are home
    {
      parent: 'face',
      p: BIG,
      s: [[SWELL, [100, 100], OUT], [SPLIT, [116, 116], IN], [SPLIT + 6, [0, 0], 0], [MERGE, [0, 0], POP], [MERGE + 10, [110, 110], POP], [MERGE + 24, [100, 100]]],
      shapes: coin(66, 0.8),
    },
    ...[0, 1, 2, 3].map(piece),
    glow('root', [-156, -130], 20, popIn(land(3) + 4, BACK - 16)),
    glow('root', [160, -76], 15, popIn(land(3) + 10, BACK - 10)),
  ],
}

export default payInInstallments
