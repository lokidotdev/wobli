// Autopay Bill
import { ellipse, line, poly, rect } from '../engine.ts'
import { IN, OUT, POP, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, curl, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A bill waits with its amount due. The renew arrows on its corner turn one full cycle; as they come round a paid stamp
// slams down on the bill, which takes the hit, and the amount turns green. After a hold the stamp lifts away, the amount
// turns back, and the next cycle is due.
const BILL = { x: -118, y: -150, w: 236, h: 300 }
const RENEW: Vec = [BILL.x + BILL.w - 6, BILL.y + 8] // the renew disc, over the bill's top right corner
const AMOUNT = { x: BILL.x + 26, y: 60, w: 184, h: 46 }
const STAMP: Vec = [-6, -8]
const SPIN = 8
const SPIN_LEN = 44
const PAID = SPIN + SPIN_LEN + 2 // the stamp lands
const LIFT = 140 // the stamp lifts away

const autopayBill: Icon = {
  name: 'autopay-bill',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 262], s: [100, 100], shapes: [] },
    { id: 'bill', parent: 'root', m: hit(PAID, [0, 8], 0.6), shapes: [] },
    {
      id: 'face',
      parent: 'bill',
      tilt: FACE,
      shapes: [
        { d: rect(BILL.x, BILL.y, BILL.w, BILL.h, 24), fill: 'white', depth: 1 },
        { d: poly([[BILL.x, BILL.y], [BILL.x + BILL.w, BILL.y], [BILL.x + BILL.w, BILL.y + 64], [BILL.x, BILL.y + 64]], [24, 24, 0, 0]), fill: 'deep' },
        { d: line([BILL.x + 26, BILL.y + 32], [BILL.x + 110, BILL.y + 32]), line: 7 },
        ...[0, 1, 2].map((i): Shape => ({ d: line([BILL.x + 26, BILL.y + 98 + i * 30], [BILL.x + (i === 2 ? 130 : 180), BILL.y + 98 + i * 30]) })),
        { d: rect(AMOUNT.x, AMOUNT.y, AMOUNT.w, AMOUNT.h, 12), fill: 'hot', depth: 0.3 },
        { d: line([AMOUNT.x + 20, AMOUNT.y + AMOUNT.h / 2], [AMOUNT.x + 110, AMOUNT.y + AMOUNT.h / 2]), line: 4 },
      ],
    },
    // the amount turns green: a green copy grows out of its middle
    {
      parent: 'face',
      a: [AMOUNT.x + AMOUNT.w / 2, AMOUNT.y + AMOUNT.h / 2],
      p: [AMOUNT.x + AMOUNT.w / 2, AMOUNT.y + AMOUNT.h / 2],
      s: popScale(PAID + 2, LIFT + 4),
      shapes: [
        { d: rect(AMOUNT.x, AMOUNT.y, AMOUNT.w, AMOUNT.h, 12), fill: 'ok', depth: 0.3 },
        { d: line([AMOUNT.x + 20, AMOUNT.y + AMOUNT.h / 2], [AMOUNT.x + 110, AMOUNT.y + AMOUNT.h / 2]), line: 4 },
      ],
    },
    // the renew disc and its arrows, turning once
    { parent: 'face', shapes: [{ d: ellipse(RENEW[0], RENEW[1], 54), fill: 'gold', depth: 0.7 }] },
    { parent: 'face', a: RENEW, p: RENEW, m: { r: [[SPIN, 0, SNAP], [SPIN + SPIN_LEN, 360]] }, shapes: [...curl(RENEW, 31, 200, 330), ...curl(RENEW, 31, 20, 150)] },
    // the paid stamp: drops from large onto the bill, lifts away after the hold
    {
      parent: 'face',
      a: STAMP,
      p: STAMP,
      r: -14,
      s: [[PAID - 14, [0, 0], OUT], [PAID - 8, [150, 150], IN], [PAID, [100, 100], 0], [LIFT, [100, 100], POP], [LIFT + 10, [110, 110], POP], [LIFT + 30, [0, 0]]],
      shapes: [{ d: ellipse(STAMP[0], STAMP[1], 62), fill: 'white', line: 6 }, ...checkBadge(STAMP, 46, 0.4)],
    },
    glow('root', [-170, -140], 20, popIn(PAID + 6, LIFT - 16)),
    glow('root', [176, 60], 15, popIn(PAID + 12, LIFT - 10)),
  ],
}

export default autopayBill
