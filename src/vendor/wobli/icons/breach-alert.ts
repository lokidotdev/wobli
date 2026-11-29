// Breach Alert
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, SHIELD, SHIELD_IN, facePoint, glow, hit, outAndBack, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Track, Vec } from '../engine.ts'

// A shield stands guard. A crack runs down it from the top and the shield takes the jolt; a warning sign pops onto its
// corner and pulses twice. Then a patch slaps across the crack, the shield is whole again, and the sign shrinks away. After a
// hold the patch peels off and the crack closes back up the way it ran.
const CRACK = line([6, -118], [-10, -80], [14, -52], [-8, -20], [10, 8], [-4, 30])
const WARN: Vec = [86, 64] // the warning sign's centre, on the shield's lower right
const PATCH: Vec = [2, -46]
const SPLIT = 12 // the crack starts to run
const RUN = 20
const JOLT = SPLIT + RUN // the crack lands: the shield takes it
const WARN_IN = JOLT - 4
const PULSE = [JOLT + 12, JOLT + 32] // the sign swells twice
const MEND = JOLT + 58 // the patch slaps on
const WARN_OUT = MEND + 10
const PEEL = 144 // the patch peels off, the crack closes

const pulse: Track<Vec> = PULSE.flatMap((t) => outAndBack<Vec>([100, 100], [118, 118], t, 8, t + 8, 10))

const breachAlert: Icon = {
  name: 'breach-alert',
  frames: 180,
  still: 134,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 254], s: [132, 132], shapes: [] },
    wave('root', facePoint(0, -20), 150, JOLT - 8, -70, -20),
    { id: 'shield', parent: 'root', m: hit(JOLT, [0, 8], 0.6), shapes: [] },
    {
      id: 'face',
      parent: 'shield',
      tilt: FACE,
      shapes: [
        { d: SHIELD, fill: 'ok', depth: 1 },
        { d: SHIELD_IN, fill: 'white', depth: 0.35 },
      ],
    },
    { parent: 'face', shapes: [{ d: CRACK, line: 7, trim: outAndBack(0, 1, SPLIT, RUN, PEEL + 10, 16) }] },
    // the patch: slaps across the crack, peels off after the hold
    {
      parent: 'face',
      a: PATCH,
      p: PATCH,
      r: -32,
      s: popScale(MEND - 6, PEEL),
      shapes: [
        { d: pill(PATCH[0] - 66, PATCH[1] - 22, 132, 44), fill: 'tint', depth: 0.4 },
        { d: rect(PATCH[0] - 22, PATCH[1] - 22, 44, 44, 6), fill: 'white', depth: 0.2 },
        ...[-1, 1].flatMap((s) => [-1, 1].map((t) => ({ d: ellipse(PATCH[0] + s * 9, PATCH[1] + t * 9, 3), fill: 'ink' as const, line: false }))),
      ],
    },
    // the warning sign: pops onto the corner, swells twice, shrinks away once the patch is on
    {
      parent: 'face',
      a: WARN,
      p: WARN,
      s: popScale(WARN_IN, WARN_OUT),
      m: { s: pulse },
      shapes: [
        { d: poly([[WARN[0], WARN[1] - 44], [WARN[0] + 48, WARN[1] + 36], [WARN[0] - 48, WARN[1] + 36]], 10), fill: 'gold', depth: 0.7 },
        { d: line([WARN[0], WARN[1] - 16], [WARN[0], WARN[1] + 10]), line: 8, round: true },
        { d: ellipse(WARN[0], WARN[1] + 24, 5), fill: 'ink', line: false },
      ],
    },
    glow('root', [-128, -132], 18, popIn(MEND + 4, PEEL - 16)),
    glow('root', [128, -110], 13, popIn(MEND + 10, PEEL - 10)),
  ],
}

export default breachAlert
