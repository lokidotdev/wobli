// Blood Pressure
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A cuff lies beside its monitor, joined by the tube. The start button sinks under a press and the cuff inflates in three
// pumps; on each pump the reading on the screen ticks up and the pulse dot blinks. The reading lands on 120 over 80, a check
// pops onto the screen and the cuff lets its air out. After the hold the check goes and the digits roll back to zero.
const CUFF = { x: -240, y: -56, w: 150, h: 170 }
const CUFF_MID: Vec = [CUFF.x + CUFF.w / 2, CUFF.y + CUFF.h / 2]
const MON = { x: -26, y: -132, w: 226, h: 264 }
const SCREEN = { x: -6, y: -112, w: 186, h: 150 }
const BUTTON: Vec = [44, 92]
const PULSE: Vec = [152, -88]
const DIGIT = { w: 24, h: 40 }
const TOP_Y = -98
const LOW_Y = -30

const PRESS = 6 // the start button sinks
const PUMPS = [16, 34, 52] // the cuff takes a pump, the reading ticks
const PUMP = 10
const READ = PUMPS[2] + PUMP + 4 // the reading lands, the check pops
const SIGH = READ + 6 // the cuff lets its air out
const RESET = 138 // the check goes, the digits roll back to zero
const ROLL = 10

// each digit's value after every pump: the top reads 120, the bottom 80
const TOP = [
  [0, 0, 1, 1],
  [0, 4, 8, 2],
  [0, 5, 0, 0],
]
const LOW = [
  [0, 3, 6, 8],
  [0, 6, 2, 0],
]

const digit = (steps: ReadonlyArray<number>, x: number, y: number): Shape => {
  const keys: Array<Key<string>> = [[0, numeral(steps[0], x, y, DIGIT.w, DIGIT.h)]]
  PUMPS.forEach((t, i) => keys.push([t + 2, numeral(steps[i], x, y, DIGIT.w, DIGIT.h), SOFT], [t + 8, numeral(steps[i + 1], x, y, DIGIT.w, DIGIT.h), 0]))
  keys.push([RESET, numeral(steps[3], x, y, DIGIT.w, DIGIT.h), IN], [RESET + ROLL, numeral(0, x, y, DIGIT.w, DIGIT.h)])
  return { d: keys, line: 6 }
}

// the cuff swells a step on every pump and sighs back down once the reading is in
const swell: Track<Vec> = [
  ...PUMPS.flatMap((t, i): ReadonlyArray<Key<Vec>> => [
    [t, [100 + i * 4, 100 + i * 4], SOFT],
    [t + PUMP, [104 + i * 4, 104 + i * 4], 0],
  ]),
  [SIGH, [112, 112], IN],
  [SIGH + 24, [100, 100]],
]

const cuff = (): Layer => ({
  parent: 'face',
  a: CUFF_MID,
  p: CUFF_MID,
  s: swell,
  shapes: [
    { d: rect(CUFF.x, CUFF.y, CUFF.w, CUFF.h, 46), fill: 'main', depth: 1 },
    { d: rect(CUFF.x + 26, CUFF.y + 26, CUFF.w - 52, 48, 14), fill: 'white', depth: 0.3 },
    { d: line([CUFF.x + 30, CUFF.y + 120], [CUFF.x + CUFF.w - 30, CUFF.y + 120]), round: true },
  ],
})

const bloodPressure: Icon = {
  name: 'blood-pressure',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [264, 252], s: [94, 94], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    cuff(),
    // the tube from the cuff to the monitor
    { parent: 'face', shapes: [{ d: `M${CUFF.x + CUFF.w - 6} 64C-50 64 -70 112 ${MON.x + 6} 104`, line: 16, round: true }] },
    {
      parent: 'face',
      shapes: [
        { d: rect(MON.x, MON.y, MON.w, MON.h, 30), fill: 'white', depth: 1 },
        { d: rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 16), fill: 'tint', depth: 0.2 },
        { d: line([SCREEN.x + 18, -46], [SCREEN.x + 124, -46]), line: 3 },
        { d: rect(BUTTON[0] + 50, BUTTON[1] - 10, 60, 20, 8), fill: 'grey', depth: 0.3 },
      ],
    },
    {
      parent: 'face',
      shapes: [
        ...TOP.map((steps, i) => digit(steps, SCREEN.x + 18 + i * (DIGIT.w + 12), TOP_Y)),
        ...LOW.map((steps, i) => digit(steps, SCREEN.x + 56 + i * (DIGIT.w + 12), LOW_Y)),
      ],
    },
    // the pulse dot blinks on every pump
    {
      parent: 'face',
      a: PULSE,
      p: PULSE,
      s: PUMPS.flatMap((t) => outAndBack<Vec>([100, 100], [150, 150], t, 4, t + 6, 6)),
      shapes: [{ d: ellipse(PULSE[0], PULSE[1], 10), fill: 'hot', depth: 0.3 }],
    },
    // the start button: sinks under the press
    {
      parent: 'face',
      a: BUTTON,
      p: BUTTON,
      s: outAndBack<Vec>([100, 100], [84, 84], PRESS, 5, PRESS + 6, 5),
      shapes: [{ d: ellipse(BUTTON[0], BUTTON[1], 24), fill: 'main', depth: 0.6 }],
    },
    { parent: 'face', a: [PULSE[0], 0], p: [PULSE[0], 0], s: popScale(READ, RESET - 12), shapes: checkBadge([PULSE[0], 0], 22, 0.5) },
    glow('root', [184, -170], 24, popIn(READ + 4, RESET - 14)),
    glow('root', [-200, -150], 15, popIn(READ + 10, RESET - 10)),
  ],
}

export default bloodPressure
