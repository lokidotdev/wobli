// Car Rental Key
import { ellipse, pill, poly, rect, ring } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, facePoint, glow, hit, outAndBack, phoneBody, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A phone lies in front of a rental car. The unlock button on the phone sinks under a tap and a gold digital key pops up on
// the screen; rings pulse out across to the car, which gives a little bounce as its lights blink twice. After the hold the
// key pops away and the phone goes back to its button.
const PHONE: Vec = [-120, 40] // the phone's centre on the face
const CAR: Vec = [96, -70] // the car's centre on the face
const BTN: Vec = [0, 92]
const KEY: Vec = [0, -24]

const TAP = 10 // the button sinks
const KEY_AT = TAP + 8 // the key pops up
const PULSE = KEY_AT + 10 // rings go out to the car
const BLINKS = [PULSE + 18, PULSE + 34] // the lights blink
const DONE = 134 // the key pops away

const blink = (t: number): Track<Vec> => outAndBack<Vec>([0, 0], [100, 100], t, 4, t + 8, 4)

// a car seen from the front: body, cabin, lights and wheels as their own slabs
const car = (): ReadonlyArray<Shape> => [
  ...[-78, 54].map((x): Shape => ({ d: rect(x, 40, 24, 34, 8), fill: 'deep', depth: 0.6 })),
  { d: poly([[-74, -10], [-52, -74], [52, -74], [74, -10]], [6, 14, 14, 6]), fill: 'tint', depth: 0.6 },
  { d: rect(-112, -14, 224, 70, 26), fill: 'main', depth: 1 },
  { d: pill(-40, 18, 80, 16), fill: 'white', line: 4 },
  ...[-74, 74].map((x): Shape => ({ d: ellipse(x, 12, 15), fill: 'white', depth: 0.3 })),
]

const light = (x: number): Layer => ({
  parent: 'car',
  a: [x, 12],
  p: [x, 12],
  s: [...blink(BLINKS[0]), ...blink(BLINKS[1])],
  shapes: [{ d: ellipse(x, 12, 15), fill: 'gold', depth: 0.3 }],
})

const carRentalKey: Icon = {
  name: 'car-rental-key',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 262], s: [108, 108], shapes: [] },
    // the car: one leaned silhouette, bouncing as it unlocks
    { id: 'car', parent: 'root', tilt: FACE, p: facePoint(...CAR), s: [92, 92], m: hit(BLINKS[0], [0, -8], 0.6), shapes: car() },
    ...[-74, 74].map(light),
    // the phone in front
    { id: 'phone', parent: 'root', tilt: FACE, p: facePoint(...PHONE), s: [66, 66], shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'white' }] },
    {
      parent: 'phone',
      a: BTN,
      p: BTN,
      s: outAndBack<Vec>([100, 100], [86, 86], TAP, 5, TAP + 6, 5),
      shapes: [{ d: pill(-52, BTN[1] - 20, 104, 40), fill: 'main', depth: 0.5 }, { d: pill(-24, BTN[1] - 4, 48, 8), fill: 'white', line: 3 }],
    },
    // the digital key: a bow and a toothed blade
    {
      parent: 'phone',
      a: KEY,
      p: KEY,
      s: popScale(KEY_AT, DONE),
      shapes: [
        { d: ellipse(KEY[0], KEY[1], 58), fill: 'tint', depth: 0.3 },
        { d: rect(KEY[0] - 10, KEY[1] - 6, 52, 14, 4), fill: 'gold', depth: 0.5 },
        { d: rect(KEY[0] + 22, KEY[1] + 6, 10, 12, 2), fill: 'gold', depth: 0.5 },
        { d: ring(KEY[0] - 20, KEY[1], 22, 9), fill: 'gold', depth: 0.5 },
      ],
    },
    wave('root', facePoint(...CAR), 118, PULSE, 120, 160),
    wave('root', facePoint(...CAR), 146, PULSE + 8, 124, 156),
    glow('root', [160, -160], 24, popIn(BLINKS[1] + 6, DONE - 10)),
    glow('root', [-170, -70], 15, popIn(BLINKS[1] + 12, DONE - 6)),
  ],
}

export default carRentalKey
