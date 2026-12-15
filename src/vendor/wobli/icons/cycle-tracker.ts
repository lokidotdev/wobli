// Cycle Tracker
import { bezier, ellipse, line, poly } from '../engine.ts'
import { EASY } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A round calendar lies on the table with a drop at its centre. A marker sets off from the top and runs once round the
// dial; the day dots light up behind it, the first few in the period colour, a run in the middle in the fertile colour.
// The marker comes back to the top, the drop takes the knock and a sparkle lands. After the hold the dots go out,
// last first, ready for the next cycle.
const DAYS = 28
const DIAL = 112
const PERIOD = 5 // the first days
const FERTILE = [12, 17] // and the fertile run
const MARKER_R = 22

const RUN = 10 // the marker sets off
const LEN = 76
const ROUND = RUN + LEN // back at the top
const CLEAR = 136 // the dots go out, last first
const CLEAR_GAP = 0.5

const angle = (i: number) => -90 + (i / DAYS) * 360
const at = (i: number): Vec => {
  const a = (angle(i) * Math.PI) / 180
  return [Math.cos(a) * DIAL, Math.sin(a) * DIAL]
}
const colour = (i: number): Shape['fill'] => (i < PERIOD ? 'hot' : i >= FERTILE[0] && i < FERTILE[1] ? 'gold' : 'main')

// the marker turns on the easy ease, so each dot lights on the frame the marker reaches it
const ease = bezier(...EASY)
const passes = (i: number) => {
  let t = 0
  while (t < 1 && ease(t) < i / DAYS) t += 0.005
  return Math.round(RUN + t * LEN)
}

const day = (i: number): Layer => {
  const c = at(i)
  return {
    parent: 'dial',
    a: c,
    p: c,
    s: popScale(passes(i) + 2, CLEAR + Math.round((DAYS - 1 - i) * CLEAR_GAP)),
    shapes: [{ d: ellipse(c[0], c[1], 9), fill: colour(i), depth: 0.4 }],
  }
}

const DROP = 'M0 -58C18 -34 42 -6 42 18A42 42 0 0 1 -42 18C-42 -6 -18 -34 0 -58Z'

const cycleTracker: Icon = {
  name: 'cycle-tracker',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 254], s: [100, 100], shapes: [] },
    {
      id: 'dial',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: ellipse(0, 0, 158), fill: 'deep', depth: 1 },
        { d: ellipse(0, 0, 140), fill: 'white', depth: 0.3 },
        ...Array.from({ length: DAYS }, (_, i): Shape => ({ d: ellipse(at(i)[0], at(i)[1], 6), fill: 'grey', line: 3 })),
      ],
    },
    ...Array.from({ length: DAYS }, (_, i) => day(i)),
    // the drop at the centre takes the knock when the marker comes home
    { parent: 'dial', m: hit(ROUND, [0, 6], 0.6), shapes: [{ d: DROP, fill: 'hot', depth: 0.6 }, { d: line([-18, 4], [-18, 26]), round: true }] },
    // the marker runs once round the dial, riding just outside the dots
    {
      parent: 'dial',
      a: [0, 0],
      r: [[RUN, 0, EASY], [ROUND, 360]],
      shapes: [{ d: poly([[0, -DIAL - 16], [MARKER_R - 6, -DIAL - 46], [-MARKER_R + 6, -DIAL - 46]], 4), fill: 'gold', depth: 0.5 }],
    },
    glow('root', [180, -150], 24, popIn(ROUND + 2, CLEAR - 10)),
    glow('root', [-190, 90], 15, popIn(ROUND + 8, CLEAR - 6)),
  ],
}

export default cycleTracker
