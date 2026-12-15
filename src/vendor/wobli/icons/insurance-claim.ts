// Insurance Claim
import { ellipse, line } from '../engine.ts'
import { erase } from '../motions.ts'
import { EXT, FACE, LINE, SHIELD, SHIELD_IN, carSide, checkBadge, glow, outIn, popIn, popScale } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// A car with a dent in its door, an alert badge over it. The badge pops away as a shield rises up behind the car and covers
// it; the dent smooths out and a check pops onto the shield, a sparkle landing. After the hold the check pops away, the
// shield sinks away, the dent comes back and the alert badge returns.
const SHIELD_AT: Vec = [-17, -96] // the shield's centre, behind the car
const SHIELD_K = 1.6
const SHIELD_FOOT: Vec = [SHIELD_AT[0], SHIELD_AT[1] + 110 * SHIELD_K] // it grows up from its point
const TICK: Vec = [96, -236] // the check lands on the shield's shoulder
const ALERT: Vec = [-30, -214]

const RISE = 16 // the badge pops away and the shield rises
const SMOOTH = 30 // the dent smooths out
const TICKED = 44 // the check pops onto the shield
const RUB = 120 // the check pops away
const SINK = RUB + 10 // the shield sinks away
const DENT = SINK + 4 // the dent comes back
const RETURN = 148 // the alert badge pops back in

const insuranceClaim: Icon = {
  name: 'insurance-claim',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [280, 330], s: [80, 80], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the shield rises behind the car, growing up from its point
    {
      id: 'shield',
      parent: 'face',
      a: SHIELD_FOOT,
      p: SHIELD_FOOT,
      s: popScale(RISE, SINK),
      shapes: [],
    },
    {
      parent: 'shield',
      p: SHIELD_AT,
      s: [SHIELD_K * 100, SHIELD_K * 100],
      shapes: [
        { d: SHIELD, fill: 'deep', depth: 0.6 },
        { d: SHIELD_IN, fill: 'white', depth: 0.3 },
      ],
    },
    { parent: 'face', shapes: carSide() },
    // the dent in the door: a crumple of ink that rubs out and comes back
    {
      parent: 'face',
      shapes: [
        { d: line([-66, -94], [-50, -76], [-36, -90], [-22, -70], [-6, -84]), line: 5, trim: erase(SMOOTH, DENT) },
        { d: line([-52, -60], [-30, -56], [-14, -60]), line: 4, trim: erase(SMOOTH + 5, DENT + 5) },
      ],
    },
    // the alert badge over the car
    {
      parent: 'face',
      a: ALERT,
      p: ALERT,
      m: outIn(RISE, RETURN),
      shapes: [
        { d: ellipse(ALERT[0], ALERT[1], 32), fill: 'hot', depth: 0.7 },
        { d: line([ALERT[0], ALERT[1] - 16], [ALERT[0], ALERT[1] + 4]), line: 8, round: true },
        { d: ellipse(ALERT[0], ALERT[1] + 16, 4), fill: 'ink', line: false },
      ],
    },
    { parent: 'face', a: TICK, p: TICK, s: popScale(TICKED, RUB), shapes: checkBadge(TICK, 34) },
    glow('root', [-210, -230], 22, popIn(TICKED + 8, RUB - 8)),
    glow('root', [170, -260], 15, popIn(TICKED + 14, RUB - 2)),
  ],
}

export default insuranceClaim
