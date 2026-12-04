// Payment Retry
import { ellipse, line, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, buzz, checkBadge, curl, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// A card is charged and declined: a red cross pops onto its corner and the card shakes its head. The cross shrinks away, a
// retry sign pops up in its place and turns once, and as it comes round it gives way to a green check; the card takes the
// success with a nod. After a hold the check shrinks away and the card waits to be charged again.
const CARD = { x: -160, y: -100, w: 320, h: 200 }
const BADGE: Vec = [CARD.x + CARD.w - 26, CARD.y + 18] // the badge spot, over the card's top right corner
const FAIL = 12 // the cross pops on, the card shakes
const CROSS_OUT = FAIL + 36
const RETRY = CROSS_OUT + 4 // the retry sign pops up
const SPIN = RETRY + 8
const SPIN_LEN = 40
const PASS = SPIN + SPIN_LEN // the check
const CLEAR = 146 // the check leaves

const cross = ([x, y]: Vec, r: number) => [
  { d: ellipse(x, y, r), fill: 'hot' as const, depth: 0.6 },
  { d: line([x - r * 0.36, y - r * 0.36], [x + r * 0.36, y + r * 0.36]), line: 8, round: true },
  { d: line([x + r * 0.36, y - r * 0.36], [x - r * 0.36, y + r * 0.36]), line: 8, round: true },
]

const paymentRetry: Icon = {
  name: 'payment-retry',
  frames: 180,
  still: 112,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 262], s: [100, 100], shapes: [] },
    { id: 'card', parent: 'root', m: [buzz(FAIL + 2, 4, 5), hit(PASS, [0, 7], 0.6)], shapes: [] },
    {
      id: 'face',
      parent: 'card',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'main', depth: 1 },
        { d: rect(CARD.x, CARD.y + 44, CARD.w, 34), fill: 'deep' },
        { d: rect(CARD.x + 30, CARD.y + 100, 52, 40, 9), fill: 'gold', depth: 0.25 },
        { d: line([CARD.x + 30, CARD.y + 166], [CARD.x + 200, CARD.y + 166]), line: 6, round: true },
      ],
    },
    { parent: 'face', a: BADGE, p: BADGE, s: popScale(FAIL, CROSS_OUT), shapes: cross(BADGE, 40) },
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      s: popScale(RETRY, PASS - 6),
      m: { r: [[SPIN, 0, SNAP], [SPIN + SPIN_LEN, 360]] },
      shapes: [{ d: ellipse(BADGE[0], BADGE[1], 40), fill: 'gold', depth: 0.6 }, ...curl(BADGE, 23, 200, 330), ...curl(BADGE, 23, 20, 150)],
    },
    { parent: 'face', a: BADGE, p: BADGE, s: popScale(PASS - 2, CLEAR), shapes: checkBadge(BADGE, 40, 0.6) },
    glow('root', [-190, -110], 20, popIn(PASS + 6, CLEAR - 16)),
    glow('root', [-120, 150], 14, popIn(PASS + 12, CLEAR - 10)),
  ],
}

export default paymentRetry
