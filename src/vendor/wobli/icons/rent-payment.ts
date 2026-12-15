// Rent Payment
import { pill } from '../engine.ts'
import { DROP } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, coin, facePoint, glow, hit, house, popIn, popScale } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// A house with a coin slot in its roof. A gold coin pops in above it and drops into the slot on an ease in, vanishing behind the
// roof, and the house takes the hit; a paid check pops onto the house's corner with a sparkle. After the hold the check goes,
// and the coin pops in above again for next month.
const HOME: Vec = [0, 70] // the house's foot on the face
const W = 200 // the house's width
const K = W / 60
const SLOT: Vec = facePoint(HOME[0], HOME[1] - 74 * K) // the slot in the roof, in the root's space
const APPEAR = 6 // the coin pops in above the slot
const FALL = 22 // it lets go
const FALL_LEN = 16
const LAND = FALL + FALL_LEN // it is in: the house takes the hit
const PAID = LAND + 6 // the check pops in
const CLEAR = 132
const ABOVE = 96 // how far above the slot the coin hangs

const CHECK: Vec = [HOME[0] + 30 * K, HOME[1] - 50 * K] // on the house's top right corner, on the face

const rentPayment: Icon = {
  name: 'rent-payment',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 274], s: [96, 96], m: hit(LAND, [0, 8], 0.6), shapes: [] },
    // the coin: drawn behind the house, so it disappears into the slot as it drops
    {
      parent: 'root',
      p: [[FALL, [SLOT[0], SLOT[1] - ABOVE], DROP], [LAND, [SLOT[0], SLOT[1] + 30]]],
      s: popScale(APPEAR, LAND + 30),
      ip: APPEAR,
      op: LAND + 2,
      shapes: coin(30),
    },
    { id: 'home', parent: 'root', tilt: FACE, p: HOME, shapes: house(W, 1) },
    { parent: 'home', shapes: [{ d: pill(-34, -76 * K, 68, 12), fill: 'ink', line: false }] },
    { parent: 'root', tilt: FACE, a: CHECK, p: CHECK, m: popIn(PAID, CLEAR), shapes: checkBadge(CHECK, 30, 0.7) },
    glow('root', [170, -190], 22, popIn(PAID + 4, CLEAR - 6)),
    glow('root', [-180, -120], 15, popIn(PAID + 10, CLEAR)),
  ],
}

export default rentPayment
