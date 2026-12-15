// Keys Handover
import { ellipse, rect, ring } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, facePoint, glow, hit, house, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// The agent and the buyer stand either side of a dark house. The agent holds out the house key and passes it across in an arc
// into the buyer's hands; the buyer takes it with a little bob and the house's windows light up one after the other, with a
// sparkle. After the hold the windows go dark and the key goes back the way it came.
const HOME: Vec = [0, 30] // the house's foot on the face
const AGENT = facePoint(-150, 112) // each person's feet, in the root's space
const BUYER = facePoint(150, 112)
const PERSON: Vec = [84, 84]
const PASS = 16 // the key leaves the agent
const PASS_LEN = 28
const CATCH = PASS + PASS_LEN // the buyer takes it: the lights come on
const LIGHTS = CATCH + 4
const DARK = 128 // the lights go off
const BACK = 138 // the key goes back
const HELD = (feet: Vec, s: 1 | -1): Vec => [feet[0] + s * 40, feet[1] - 52] // where a person holds the key, out in front
const KEY_P: Track<Vec> = [
  [PASS, HELD(AGENT, 1), SOFT, [[50, -90], [-50, -90]]],
  [CATCH, HELD(BUYER, -1), 0],
  [BACK, HELD(BUYER, -1), IN, [[-50, -90], [50, -90]]],
  [BACK + PASS_LEN, HELD(AGENT, 1)],
]

// a standing person, upright, feet at 0 0: base disc, shoulders, head
const person = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: ellipse(0, 2, 44, 18), fill: 'white', depth: 0.4 },
  { d: 'M-36 0L-36 -34A36 34 0 0 1 36 -34L36 0Z', fill, depth: 0.7 },
  { d: ellipse(0, -94, 25), fill, depth: 0.6 },
]

// the house key, upright: a ring head, a shaft, two teeth
const key = (): ReadonlyArray<Shape> => [
  { d: rect(-2, -5, 52, 10, 3), fill: 'gold', depth: 0.4 },
  { d: rect(32, 4, 8, 10, 2), fill: 'gold', depth: 0.4 },
  { d: rect(44, 4, 6, 8, 2), fill: 'gold', depth: 0.4 },
  { d: ring(-14, 0, 18, 8), fill: 'gold', depth: 0.5 },
]

const WINDOWS: ReadonlyArray<Vec> = [[-52, -62], [52, -62]] // each window's middle, on the house's own drawing
const windowLight = (c: Vec, i: number): Layer => ({
  parent: 'home',
  a: c,
  p: c,
  m: popIn(LIGHTS + i * 5, DARK + i * 4),
  shapes: [{ d: rect(c[0] - 13, c[1] - 13, 26, 26, 4), fill: 'gold', depth: 0.2 }],
})

const keysHandover: Icon = {
  name: 'keys-handover',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 268], s: [100, 100], shapes: [] },
    { id: 'home', parent: 'root', tilt: FACE, p: HOME, shapes: house(150, 1) },
    { parent: 'home', shapes: WINDOWS.map((c): Shape => ({ d: rect(c[0] - 13, c[1] - 13, 26, 26, 4), fill: 'grey', depth: 0.2 })) },
    ...WINDOWS.map(windowLight),
    { parent: 'root', p: AGENT, s: PERSON, m: hit(PASS + 2, [4, 2], 0.6), shapes: person('deep') },
    {
      parent: 'root',
      p: BUYER,
      s: PERSON,
      m: { p: outAndBack<Vec>([0, 0], [0, -22], CATCH, 8, CATCH + 8, 10) },
      shapes: person('main'),
    },
    { parent: 'root', p: KEY_P, r: [[PASS, 0, SOFT], [CATCH, 180, 0], [BACK, 180, IN], [BACK + PASS_LEN, 0]], shapes: key() },
    glow('root', [170, -190], 22, popIn(LIGHTS + 6, DARK - 6)),
    glow('root', [-190, -130], 15, popIn(LIGHTS + 12, DARK)),
  ],
}

export default keysHandover
