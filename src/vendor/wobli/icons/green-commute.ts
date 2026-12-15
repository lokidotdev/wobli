// Green Commute
import { ellipse, line, pill, rect } from '../engine.ts'
import { EASY, IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, mapPin, numeral, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A city map lies on the table with the ride to work marked on it. The bike sets off from home and rolls along the
// curving route, the stretch behind it turning green, until it reaches the office pin. A CO2 saved badge pops up and its
// count rolls up to 4 kg. After the hold the badge goes, the green clears and the bike is back home for tomorrow.
const MAP = { x: -190, y: -150, w: 380, h: 300 }
const HOME: Vec = [-130, 90]
const WORK: Vec = [120, -70]
const BEND: readonly [Vec, Vec] = [[190, 0], [-190, 0]] // the route's tangents out of home and into work
const ROUTE = `M${HOME[0]} ${HOME[1]}C${HOME[0] + BEND[0][0]} ${HOME[1] + BEND[0][1]} ${WORK[0] + BEND[1][0]} ${WORK[1] + BEND[1][1]} ${WORK[0]} ${WORK[1]}`
const BADGE: Vec = [70, 96]
const DIGIT = { x: BADGE[0] + 6, y: BADGE[1] - 22, w: 24, h: 44 }

const RIDE = 10 // the bike sets off
const LEN = 56
const ARRIVE = RIDE + LEN
const SAVED = ARRIVE + 4 // the badge pops up
const BACK = 136 // the badge goes, the green clears
const HOME_AGAIN = BACK + 16 // the bike is back home

const COUNT: Track<string> = [
  [SAVED + 4, numeral(0, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), SOFT],
  [SAVED + 10, numeral(2, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), 0],
  [SAVED + 12, numeral(2, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), SOFT],
  [SAVED + 18, numeral(4, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), 0],
  [BACK + 8, numeral(4, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), 0],
  [BACK + 9, numeral(0, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h)],
] as ReadonlyArray<Key<string>>

// the bike token: a green disc with two wheels and a frame
const BIKE: ReadonlyArray<Shape> = [
  { d: ellipse(0, 0, 34), fill: 'ok', depth: 0.6 },
  ...[-12, 12].map((x): Shape => ({ d: ellipse(x, 6, 9), fill: 'white', line: 3 })),
  { d: line([-12, 6], [-2, -8], [12, 6]), line: 3, round: true },
  { d: line([-6, -12], [2, -12]), line: 3, round: true },
]

const greenCommute: Icon = {
  name: 'green-commute',
  frames: 180,
  still: SAVED + 40,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], shapes: [] },
    {
      id: 'map',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(MAP.x, MAP.y, MAP.w, MAP.h, 28), fill: 'white', depth: 1 },
        { d: rect(MAP.x + 26, MAP.y + 26, 110, 80, 18), fill: 'tint', line: 4 },
        { d: rect(MAP.x + MAP.w - 120, MAP.y + MAP.h - 96, 94, 70, 18), fill: 'tint', line: 4 },
        { d: ROUTE, line: 18, round: true },
        { d: ROUTE, line: 10, round: true, fill: 'grey' },
        { d: ellipse(HOME[0], HOME[1], 16), fill: 'white', depth: 0.3 },
      ],
    },
    // the green behind the bike
    { parent: 'map', shapes: [{ d: ROUTE, line: 10, round: true, trim: [[RIDE, 0, EASY], [ARRIVE, 1, 0], [BACK, 1, IN], [BACK + 12, 0]] }] },
    { parent: 'map', shapes: [{ d: mapPin(WORK[0], WORK[1] - 4, 0.4), fill: 'hot', depth: 0.6 }, { d: ellipse(WORK[0], WORK[1] - 68, 12), fill: 'white', line: 4 }] },
    // the bike: rides home to work along the route, pops away at the end and is back home
    {
      parent: 'map',
      p: [[RIDE, HOME, EASY, BEND], [ARRIVE, WORK, 0], [BACK + 10, HOME]],
      s: [[BACK, [100, 100], IN], [BACK + 8, [0, 0], 0], [HOME_AGAIN, [0, 0], SOFT], [HOME_AGAIN + 10, [100, 100]]],
      shapes: BIKE,
    },
    // the CO2 saved badge
    {
      parent: 'map',
      a: BADGE,
      p: BADGE,
      s: popScale(SAVED, BACK),
      shapes: [
        { d: pill(BADGE[0] - 64, BADGE[1] - 34, 128, 68), fill: 'white', depth: 0.6 },
        { d: ellipse(BADGE[0] - 30, BADGE[1], 20), fill: 'ok', depth: 0.3 },
        { d: line([BADGE[0] - 40, BADGE[1] + 10], [BADGE[0] - 22, BADGE[1] - 8]), line: 4, round: true },
        { d: COUNT, line: 6 },
      ],
    },
    glow('root', [196, -170], 22, popIn(SAVED + 4, BACK - 10)),
    glow('root', [-212, 40], 15, popIn(SAVED + 10, BACK - 6)),
  ],
}

export default greenCommute
