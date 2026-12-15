// EV Charging
import { ellipse, poly, rect } from '../engine.ts'
import { IN, SOFT, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, carSide, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A car waits beside its charger. The plug lifts out of the charger's holster and travels on its cable into the port on the
// car's rear quarter; the car takes the push, the port lights and a battery pops up over the roof, a bolt on it. The charge
// climbs in three steps, the bolt beating with each, and a sparkle lands on full. After the hold the plug goes home the way
// it came, the light goes out and the battery drains and pops away.
const HOLSTER: Vec = [262, -104] // the plug resting on the charger's face
const PORT: Vec = [136, -82] // its nose in the car's port
const CABLE_FROM: Vec = [240, -26] // the cable leaves the charger here

const GO = 10 // the plug lifts out
const TRAVEL = 26
const CONNECT = GO + TRAVEL // in the port: the car takes the push, the battery pops up
const STEPS = [CONNECT + 8, 60, 78] as const // the charge climbs a step on each
const STEP_LEN = 12
const FULL = STEPS[2] + STEP_LEN
const UNPLUG = 124 // the plug goes home
const DRAIN = UNPLUG + 6
const GONE = DRAIN + 16 // the battery pops away

const PLUG: Track<Vec> = outAndBack<Vec>(HOLSTER, PORT, GO, TRAVEL, UNPLUG, TRAVEL)

// the cable hangs from the charger to the back of the plug; one curve, so the two ends morph together
const cable = ([x, y]: Vec) => `M${CABLE_FROM[0]} ${CABLE_FROM[1]}C${CABLE_FROM[0] - 20} ${CABLE_FROM[1] + 40} ${x + 70} ${y + 90} ${x + 40} ${y}`
const CABLE: Track<string> = outAndBack(cable(HOLSTER), cable(PORT), GO, TRAVEL, UNPLUG, TRAVEL)

// the battery over the roof, filling from its left end: one rect growing wider, so every key shares its commands
const CELL: Vec = [-14, -216]
const level = (w: number) => rect(CELL[0] - 50, CELL[1] - 14, w, 28, 6)
const LEVELS = [20, 44, 68, 92] as const
const CHARGE: Track<string> = [
  [STEPS[0], level(LEVELS[0]), SOFT],
  [STEPS[0] + STEP_LEN, level(LEVELS[1]), 0],
  [STEPS[1], level(LEVELS[1]), SOFT],
  [STEPS[1] + STEP_LEN, level(LEVELS[2]), 0],
  [STEPS[2], level(LEVELS[2]), SOFT],
  [FULL, level(LEVELS[3]), 0],
  [DRAIN, level(LEVELS[3]), IN],
  [DRAIN + 14, level(LEVELS[0])],
]
const BOLT: Vec = [CELL[0] - 4, CELL[1]]
const pulse = (t: number, k: number): Track<Vec> => outAndBack<Vec>([100, 100], [k, k], t, 6, t + 6, 10)
const BOLT_SCALE: Track<Vec> = [...(twinkle(CONNECT + 4).s ?? []), ...pulse(STEPS[1], 114), ...pulse(STEPS[2], 126), ...(twinkle(DRAIN, true).s ?? [])]

// the plug, nose pointing left at 0 0: the nose, its grip and a ridge on the grip
const plug = (): ReadonlyArray<Shape> => [
  { d: rect(0, -9, 14, 18, 3), fill: 'grey', depth: 0.5 },
  { d: rect(12, -14, 30, 28, 8), fill: 'deep', depth: 0.7 },
]

// the shared car with the charge port on its rear quarter
const car = (): ReadonlyArray<Shape> => [...carSide(), { d: ellipse(PORT[0] - 2, PORT[1], 10), fill: 'deep', depth: 0.3 }]

const evCharging: Icon = {
  name: 'ev-charging',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [218, 336], s: [80, 80], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the charger post, its screen and the holster the plug rests on
    {
      parent: 'face',
      shapes: [
        { d: rect(236, -182, 56, 182, 14), fill: 'white', depth: 1 },
        { d: rect(246, -168, 36, 32, 7), fill: 'tint', depth: 0.3 },
        { d: rect(252, -118, 30, 28, 6), fill: 'grey', depth: 0.3 },
      ],
    },
    // the car takes the push as the plug goes in
    { id: 'car', parent: 'face', m: hit(CONNECT, [-4, 2], 0.6), shapes: car() },
    { parent: 'car', a: [PORT[0] - 2, PORT[1]], p: [PORT[0] - 2, PORT[1]], s: popScale(CONNECT, UNPLUG), shapes: [{ d: ellipse(PORT[0] - 2, PORT[1], 6), fill: 'ok', line: 3 }] },
    { parent: 'face', shapes: [{ d: CABLE, line: 8, round: true }] },
    { parent: 'face', p: PLUG, shapes: plug() },
    // the battery over the roof: pops up on the connect, fills a step at a time, drains and pops away after the hold
    {
      id: 'battery',
      parent: 'face',
      a: CELL,
      p: CELL,
      s: popScale(CONNECT, GONE),
      shapes: [
        { d: rect(CELL[0] + 60, CELL[1] - 10, 10, 20, 3), fill: 'white', depth: 0.4 },
        { d: rect(CELL[0] - 62, CELL[1] - 26, 124, 52, 14), fill: 'white', depth: 0.5 },
        { d: [[0, level(LEVELS[0])], ...CHARGE], fill: 'ok', line: 4 },
      ],
    },
    { parent: 'battery', a: BOLT, p: BOLT, s: BOLT_SCALE, shapes: [{ d: poly([[BOLT[0] + 6, BOLT[1] - 22], [BOLT[0] - 12, BOLT[1] + 4], [BOLT[0], BOLT[1] + 4], [BOLT[0] - 4, BOLT[1] + 22], [BOLT[0] + 12, BOLT[1] - 4], [BOLT[0], BOLT[1] - 4]], 3), fill: 'gold', line: 4 }] },
    glow('root', [-150, -270], 22, popIn(FULL, UNPLUG - 8)),
    glow('root', [150, -250], 15, popIn(FULL + 6, UNPLUG - 2)),
  ],
}

export default evCharging
