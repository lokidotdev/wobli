// Parking Finder
import { ellipse, line, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, facePoint, glow, mapPin, outAndBack, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A parking lot seen from above, the middle bay empty between two parked cars. A P pin pops up over the free bay and pulses.
// A car pops in on the aisle, drives along it and swings round into the bay; the pin pulses again on the frame it parks and a
// sparkle lands. After the hold the car reverses out the way it came and pops away, and the pin goes.
const BAYS = [-102, 0, 102] // each bay's centre
const BAY = { y: -142, w: 96, h: 132 }
const FREE = 1
const SLOT: Vec = [BAYS[FREE], -74] // where the car parks
const ENTRY: Vec = [132, 66] // where it pops in on the aisle, facing left

const PIN_IN = 6
const CAR_IN = 18
const DRIVE = 26
const PARK = 76
const BACK = 112 // reverses out
const BACK_LEN = 30
const CAR_OUT = BACK + BACK_LEN + 4
const PIN_OUT = CAR_OUT + 2

// along the aisle heading left, then curving up into the bay; out the same curve in reverse
const ROUTE: Track<Vec> = [
  [DRIVE, ENTRY, SNAP, [[-90, 0], [0, 80]]],
  [PARK, SLOT, 0],
  [BACK, SLOT, SNAP, [[0, 80], [-90, 0]]],
  [BACK + BACK_LEN, ENTRY],
]
const HEADING: Track<number> = [[DRIVE + 10, -90, SNAP], [PARK, 0, 0], [BACK, 0, SNAP], [BACK + BACK_LEN - 6, -90]]

// a car seen from above, nose up, about 0 0: body, windscreen, rear window and headlights
const car = (fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: rect(-32, -56, 64, 112, 22), fill, depth: 0.8 },
  { d: rect(-24, -30, 48, 24, 7), fill: 'tint', depth: 0.2 },
  { d: rect(-22, 26, 44, 14, 5), fill: 'tint', depth: 0.2 },
  ...[-18, 18].map((x): Shape => ({ d: ellipse(x, -50, 5), fill: 'gold', line: 3 })),
]

const PIN_TIP = facePoint(SLOT[0], BAY.y + 6)
const PIN_K = 0.44
const HEAD: Vec = [PIN_TIP[0], PIN_TIP[1] - 160 * PIN_K]
const pulse = (t: number): Track<Vec> => outAndBack<Vec>([100, 100], [114, 114], t, 6, t + 6, 10)
const PIN_SCALE: Track<Vec> = [...popScale(PIN_IN, PIN_OUT).slice(0, 3), ...pulse(PARK), ...popScale(PIN_IN, PIN_OUT).slice(3)]

const parked = (x: number): Layer => ({ parent: 'face', p: [x, SLOT[1]], shapes: car('deep') })

const parkingFinder: Icon = {
  name: 'parking-finder',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 284], s: [94, 94], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -164, 352, 290, 28), fill: 'grey', depth: 1 },
        ...[-153, -51, 51, 153].map((x): Shape => ({ d: line([x, BAY.y], [x, BAY.y + BAY.h]), line: 6, round: true })),
        ...[-110, -40, 30, 100].map((x): Shape => ({ d: line([x, 66], [x + 34, 66]), line: 5, round: true })),
        { d: rect(SLOT[0] - BAY.w / 2 + 8, BAY.y + 6, BAY.w - 16, BAY.h - 14, 12), fill: 'paper', depth: 0.15 },
      ],
    },
    parked(BAYS[0]),
    parked(BAYS[2]),
    { parent: 'face', p: ROUTE, r: HEADING, s: popScale(CAR_IN, CAR_OUT), shapes: car('main') },
    // the P pin over the free bay: pulses as it lands and again when the car parks
    wave('root', HEAD, 70, PIN_IN + 8),
    wave('root', HEAD, 70, PARK),
    {
      parent: 'root',
      a: PIN_TIP,
      p: PIN_TIP,
      s: PIN_SCALE,
      shapes: [
        { d: mapPin(PIN_TIP[0], PIN_TIP[1], PIN_K), fill: 'ok', depth: 0.6 },
        { d: ellipse(HEAD[0], HEAD[1], 24), fill: 'white', depth: 0.3 },
        { d: line([HEAD[0] - 7, HEAD[1] + 13], [HEAD[0] - 7, HEAD[1] - 12], [HEAD[0] + 7, HEAD[1] - 12], [HEAD[0] + 7, HEAD[1]], [HEAD[0] - 7, HEAD[1]]), line: 5 },
      ],
    },
    glow('root', [-190, -150], 20, popIn(PARK + 4, BACK - 6)),
    glow('root', [196, -96], 14, popIn(PARK + 10, BACK)),
  ],
}

export default parkingFinder
