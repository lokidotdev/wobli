// Cost Monitor
import { ellipse, line, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A bill sits beside a spend gauge with a red budget line near its top. Line items print onto the bill one at a time, and
// with each the gauge's fill climbs a step; the last step pushes it up close under the line, it bobs there without touching,
// and a check pops by the line with a sparkle. After the hold the items rub back off, last first, and the gauge drains.
const BILL = { x: -186, y: -160, w: 186, h: 300 }
const TUBE = { x: 56, y: -156, w: 72, h: 290 }
const BUDGET = 0.7 // the budget line's height up the tube, drawn as a dashed red rule
const STEPS = [0.06, 0.24, 0.42, 0.6] // the fill before any item, then after each
const ITEMS = [-58, -6, 46] // each line item's y on the bill
const ITEM_W = [96, 120, 80]

const FIRST = 14
const GAP = 22
const itemAt = (i: number) => FIRST + i * GAP
const RISE = 12
const riseAt = (i: number) => itemAt(i) + 6
const UNDER = riseAt(ITEMS.length - 1) + RISE // the fill comes to rest under the line
const CLEAR = 126 // the check goes
const rubAt = (i: number) => CLEAR + 4 + (ITEMS.length - 1 - i) * 6
const DRAIN = rubAt(0) + 4

const tubeY = (k: number) => TUBE.y + TUBE.h * (1 - k)
const fill = (k: number) => rect(TUBE.x + 10, tubeY(k), TUBE.w - 20, TUBE.y + TUBE.h - 10 - tubeY(k), 16)

// the fill climbs a step per item, and drains in one go after the hold
const FILL: Track<string> = [
  ...ITEMS.flatMap((_, i) => [[riseAt(i), fill(STEPS[i]), SOFT], [riseAt(i) + RISE, fill(STEPS[i + 1]), 0]] as const),
  [DRAIN, fill(STEPS[ITEMS.length]), IN],
  [DRAIN + 20, fill(STEPS[0])],
]

const itemLine = (i: number, w: number) => pill(BILL.x + 56, ITEMS[i] - 8, Math.max(w, 16), 16)

const item = (i: number): Layer => ({
  parent: 'face',
  ip: itemAt(i),
  op: rubAt(i) + 10,
  shapes: [
    { d: ellipse(BILL.x + 34, ITEMS[i], 11), fill: 'gold', depth: 0.3 },
    { d: outAndBack(itemLine(i, 0), itemLine(i, ITEM_W[i]), itemAt(i), 10, rubAt(i), 10), fill: 'grey', depth: 0.2 },
  ],
})

const LINE_Y = tubeY(BUDGET)
const BADGE: Vec = [TUBE.x + TUBE.w + 46, LINE_Y]

const costMonitor: Icon = {
  name: 'cost-monitor',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 268], s: [94, 94], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        // the bill: its header, and a total rule under the items
        { d: rect(BILL.x, BILL.y, BILL.w, BILL.h, 22), fill: 'white', depth: 1 },
        { d: pill(BILL.x + 28, BILL.y + 28, 90, 26), fill: 'main', depth: 0.3 },
        { d: line([BILL.x + 24, 92], [BILL.x + BILL.w - 24, 92]), line: 5 },
        { d: pill(BILL.x + BILL.w - 96, 108, 70, 22), fill: 'deep', depth: 0.3 },
        // the gauge's tube
        { d: rect(TUBE.x, TUBE.y, TUBE.w, TUBE.h, 30), fill: 'white', depth: 1 },
      ],
    },
    ...ITEMS.map((_, i) => item(i)),
    // the fill bobs once on arriving under the line
    { parent: 'face', m: [hit(UNDER, [0, -10], 0.5)], shapes: [{ d: FILL, fill: 'ok', depth: 0.2 }] },
    { parent: 'face', shapes: [-34, 0, 34].map((dx): Shape => ({ d: pill(TUBE.x + TUBE.w / 2 + dx - 14, LINE_Y - 6, 28, 12), fill: 'hot', depth: 0.4 })) },
    { parent: 'face', a: BADGE, p: BADGE, s: popScale(UNDER + 4, CLEAR), shapes: checkBadge(BADGE, 30) },
    glow('root', [-230, -200], 18, popIn(UNDER + 8, CLEAR - 8)),
    glow('root', [220, 110], 14, popIn(UNDER + 14, CLEAR - 2)),
  ],
}

export default costMonitor
