// Car Wash
import { at, ellipse, line, rect } from '../engine.ts'
import { slide } from '../motions.ts'
import { EXT, FACE, LINE, carSide, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A car stands in the wash bay. The roller brush on its gantry sweeps over it from nose to tail, leaving suds on the body
// the moment it passes each spot. It holds past the tail, then sweeps back to rinse: each bubble pops on the frame the brush
// comes back over it. With the car clean two sparkles land.
const FROM = -228 // the brush's centre at rest, before the nose
const TRAVEL = 410 // how far it sweeps, past the tail
const PASS = 8 // it starts over the car
const PASS_LEN = 52
const HOLD = 12
const RINSE = PASS + PASS_LEN + HOLD // and comes back
const CLEAN = RINSE + PASS_LEN + 2 // the car shines
const SWEEP = slide([TRAVEL, 0], PASS, HOLD, PASS_LEN)

// where the brush's centre is on frame f, so each bubble can wait for it
const brushAt = (f: number) => FROM + at(SWEEP.p ?? [], f)[0]
const firstFrom = (from: number, x: number, ahead: boolean) => {
  let f = from
  while (f < 179 && (ahead ? brushAt(f) < x : brushAt(f) > x)) f++
  return f
}

// the suds on the body: centre and radius
const BUBBLES: ReadonlyArray<readonly [Vec, number]> = [
  [[-150, -72], 16],
  [[-104, -112], 13],
  [[-60, -70], 19],
  [[-6, -118], 14],
  [[36, -66], 17],
  [[88, -104], 13],
  [[122, -64], 15],
]

const bubble = ([c, r]: (typeof BUBBLES)[number]): Layer => ({
  parent: 'face',
  a: c,
  p: c,
  s: popScale(firstFrom(PASS, c[0], true), firstFrom(RINSE, c[0], false)),
  shapes: [{ d: ellipse(c[0], c[1], r), fill: 'white', depth: 0.3 }, { d: ellipse(c[0] - r * 0.3, c[1] - r * 0.3, r * 0.22), fill: 'ink', line: false }],
})

// the gantry: a beam riding over the roof and the roller hanging from it to the floor, its bristle stripes
const W = 46
const GANTRY: ReadonlyArray<Shape> = [
  { d: rect(FROM - W / 2, -212, W, 206, W / 2), fill: 'ok', depth: 0.9 },
  ...[-170, -130, -90, -50].map((y): Shape => ({ d: line([FROM - W / 2 + 4, y + 10], [FROM + W / 2 - 4, y - 10]), line: 4 })),
  { d: rect(FROM - 44, -244, 88, 30, 10), fill: 'deep', depth: 1 },
]

const carWash: Icon = {
  name: 'car-wash',
  frames: 180,
  still: 140,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 312], s: [72, 72], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [{ d: rect(-254, -10, 492, 22, 10), fill: 'grey', depth: 0.6 }] },
    { parent: 'face', shapes: carSide() },
    ...BUBBLES.map(bubble),
    { parent: 'face', m: SWEEP, shapes: GANTRY },
    glow('root', [-170, -250], 22, popIn(CLEAN, CLEAN + 18)),
    glow('root', [120, -280], 15, popIn(CLEAN + 4, CLEAN + 22)),
  ],
}

export default carWash
