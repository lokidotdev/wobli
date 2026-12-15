// Tyre Pressure
import { ellipse, line, poly, rect } from '../engine.ts'
import { IN, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, outAndBack, polar, popIn, popScale, sector } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A tyre stands with its valve up on the right. A pressure gauge comes down onto the valve and the tyre takes the push;
// the gauge's needle springs up out of the red, overshoots and settles in the green, and a check pops beside the tyre.
// After the hold the needle drops back, the gauge lifts off the way it came and the check goes.
const VALVE_DEG = -48
const VALVE = polar(VALVE_DEG, 92) // the valve's tip
const AWAY: Vec = [56, -56] // where the gauge waits, up and right of the valve
const DIAL: Vec = [92, -92] // the gauge's dial, from the end of its chuck
const DIAL_R = 66

const ON = 10 // the gauge comes down
const ON_LEN = 20
const CONNECT = ON + ON_LEN // on the valve: the tyre takes the push
const READ = CONNECT + 4 // the needle springs up
const GOOD = 316 // the needle's reading, degrees clockwise from three o'clock
const REST = 150
const SETTLED = READ + 46 // the check pops
const DROP = 122 // the needle drops back
const OFF = DROP + 10 // the gauge lifts off

const NEEDLE: Track<number> = [...springTurn(GOOD - REST, READ, 0.7), [DROP, GOOD - REST, IN], [DROP + 16, 0]]

const at = ([x, y]: Vec, [dx, dy]: Vec): Vec => [x + dx, y + dy]
const dial = (deg: number, r: number) => at(DIAL, polar(deg, r))

// the tyre about 0 0: rubber with its tread notches, the rim, the hub and its bolts, the valve stem
const TYRE: ReadonlyArray<Shape> = [
  { d: ellipse(0, 0, 128), fill: 'deep', depth: 1 },
  ...Array.from({ length: 18 }, (_, i): Shape => ({ d: line(polar(i * 20, 108), polar(i * 20, 124)), line: 5 })),
  { d: ellipse(0, 0, 80), fill: 'grey', depth: 0.5 },
  { d: ellipse(0, 0, 30), fill: 'white', depth: 0.4 },
  ...[0, 72, 144, 216, 288].map((d): Shape => ({ d: ellipse(...polar(d - 90, 50), 6), fill: 'ink', line: false })),
  { d: poly([polar(VALVE_DEG - 4, 74), polar(VALVE_DEG - 3, 94), polar(VALVE_DEG + 3, 94), polar(VALVE_DEG + 4, 74)], 2), fill: 'ink', line: false },
]

// the gauge, from the end of its chuck at 0 0: the chuck and the round body; its red, gold and green bands sit about the dial
const GAUGE: ReadonlyArray<Shape> = [
  { d: poly([[-8, -8], [8, 8], [DIAL[0] - 22, DIAL[1] + 38], [DIAL[0] - 38, DIAL[1] + 22]], 4), fill: 'grey', depth: 0.6 },
  { d: ellipse(DIAL[0], DIAL[1], DIAL_R + 10), fill: 'main', depth: 0.8 },
  { d: ellipse(DIAL[0], DIAL[1], DIAL_R), fill: 'white', depth: 0.3 },
  ...([[150, 228, 'hot'], [228, 276, 'gold'], [276, 350, 'ok']] as const).map(([from, to, fill]): Shape => ({
    d: sector(34, 52, from, to),
    fill,
    depth: 0.15,
  })),
]

const tyrePressure: Icon = {
  name: 'tyre-pressure',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [238, 304], s: [90, 90], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'face', m: hit(CONNECT, [-5, 5], 0.6), shapes: TYRE },
    // the gauge comes down onto the valve and lifts off the same way
    { id: 'gauge', parent: 'face', p: outAndBack<Vec>(at(VALVE, AWAY), VALVE, ON, ON_LEN, OFF, ON_LEN), shapes: GAUGE.slice(0, 3) },
    { parent: 'gauge', p: DIAL, shapes: GAUGE.slice(3) },
    {
      parent: 'gauge',
      a: DIAL,
      p: DIAL,
      r: NEEDLE,
      shapes: [
        { d: poly([dial(REST - 90, 7), dial(REST, 58), dial(REST + 90, 7), dial(REST + 180, 12)], [3, 2, 3, 4]), fill: 'ink', line: false },
        { d: ellipse(DIAL[0], DIAL[1], 9), fill: 'ink', line: false },
      ],
    },
    { parent: 'root', a: [-150, -130], p: [-150, -130], s: popScale(SETTLED, DROP - 4), shapes: checkBadge([-150, -130], 30) },
    glow('root', [-190, 40], 18, popIn(SETTLED + 6, DROP - 10)),
    glow('root', [200, -150], 15, popIn(SETTLED + 10, DROP - 6)),
  ],
}

export default tyrePressure
