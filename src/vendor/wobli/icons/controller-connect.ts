// Controller Connect
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, buzz, glow, hit, outAndBack, popIn, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A gamepad lies in front of a console that stands dark. The pad's home button sinks and a wave rings out from it; three dots
// hop across the gap one after another, and on the frame the last reaches the console its light turns green, the console takes
// it and the pad buzzes in answer. After the hold the dots and the light go out, last first, and the loop closes.
const PAD: Vec = [-96, 100] // the gamepad's middle on the face
const HOME: Vec = [PAD[0], PAD[1] - 8] // its home button
const PRESS = 10 // the home button sinks
const RELEASE = 16
const PUSH: Vec = [-0.8, 3.6] // 4px of the extrusion: the button sinks along its own side
const RING = RELEASE + 2 // the wave rings out
const LIGHT: Vec = [170, -64] // the console's light
const LINK: ReadonlyArray<Vec> = [0.3, 0.52, 0.74].map((k): Vec => [HOME[0] + (LIGHT[0] - HOME[0]) * k, HOME[1] + (LIGHT[1] - HOME[1]) * k - 30 * Math.sin(k * Math.PI)])
const HOP = RING + 8 // the first dot pops in
const HOP_GAP = 8
const ON = HOP + HOP_GAP * LINK.length // the console's light turns on
const OFF = 132 // the light goes out, then the dots, last first

// the gamepad, flat on the face: two grips under the body, a d-pad, two buttons, two small keys
const gamepad = (): ReadonlyArray<Shape> => {
  const [x, y] = PAD
  return [
    ...[-1, 1].map((s): Shape => ({ d: ellipse(x + s * 72, y + 34, 40, 46), fill: 'main', depth: 1 })),
    { d: rect(x - 116, y - 52, 232, 104, 46), fill: 'main', depth: 1 },
    { d: rect(x - 84, y - 10, 52, 18, 4), fill: 'white', depth: 0.3 },
    { d: rect(x - 67, y - 27, 18, 52, 4), fill: 'white', depth: 0.3 },
    { d: ellipse(x + 54, y + 10, 12), fill: 'gold', depth: 0.4 },
    { d: ellipse(x + 82, y - 12, 12), fill: 'ok', depth: 0.4 },
    { d: pill(x - 20, y + 20, 18, 9), fill: 'white' },
    { d: pill(x + 4, y + 20, 18, 9), fill: 'white' },
  ]
}

// the console, upright on the same plane: body, a disc slot, a vent line and its light's dark socket
const consoleBox = (): ReadonlyArray<Shape> => [
  { d: rect(40, -180, 164, 144, 22), fill: 'deep', depth: 1 },
  { d: rect(58, -162, 128, 22, 8), fill: 'white', depth: 0.2 },
  { d: line([60, -110], [184, -110]), line: 6 },
  { d: line([60, -64], [140, -64]), line: 4 },
  { d: ellipse(LIGHT[0], LIGHT[1], 11), fill: 'grey', depth: 0.3 },
]

const dot = (c: Vec, i: number): Layer => ({ parent: 'face', a: c, p: c, m: popIn(HOP + i * HOP_GAP, OFF + 6 + (LINK.length - 1 - i) * 4), shapes: [{ d: ellipse(c[0], c[1], 10), fill: 'gold', depth: 0.4 }] })

const controllerConnect: Icon = {
  name: 'controller-connect',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [240, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { id: 'box', parent: 'face', m: hit(ON, [-2, 6], 0.6), shapes: consoleBox() },
    { parent: 'box', a: LIGHT, p: LIGHT, m: popIn(ON, OFF), shapes: [{ d: ellipse(LIGHT[0], LIGHT[1], 11), fill: 'ok', depth: 0.3 }] },
    ...LINK.map(dot),
    { id: 'pad', parent: 'face', a: PAD, p: PAD, m: buzz(ON, 3, 4), shapes: gamepad() },
    {
      parent: 'pad',
      m: { p: outAndBack<Vec>([0, 0], PUSH, PRESS, 4, RELEASE, 6), x: outAndBack(0, -4, PRESS, 4, RELEASE, 6) },
      shapes: [{ d: ellipse(HOME[0], HOME[1], 13), fill: 'white', depth: 0.5 }],
    },
    wave('pad', HOME, 58, RING),
    glow('root', [170, -200], 22, popIn(ON + 4, OFF - 8)),
    glow('root', [-190, -60], 15, popIn(ON + 10, OFF - 2)),
  ],
}

export default controllerConnect
