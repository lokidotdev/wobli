// Price Drop
import { ellipse, line, rect, ring } from '../engine.ts'
import { SNAP, SOFT, springTurn } from '../motions.ts'
import { BELL, BELL_LIP, EXT, FACE, LINE, PRICE_TAG, glow, numeral, popIn, wave } from '../parts.ts'
import type { Icon, Track, Vec } from '../engine.ts'

// A price tag hangs on its string beside a small bell. The tag is knocked and swings, and as it swings the price rolls
// down from 8 to 5 and a down arrow pops onto its corner. On that same beat the bell is let go and rings, a ripple leaving
// its rim. Both settle on the spring; after a long hold the arrow leaves and the price rolls back up.
const PIN: Vec = [0, 0] // the tag swings about its string's pin
const HANG: Vec = [0, -116] // the bell swings about its hanger
const ARROW: Vec = [62, 250]
const PRICE: Vec = [0, 176]
const DIGIT = { w: 34, h: 56 }

const KNOCK = 16 // the tag is knocked
const DROP = 28 // the far end of its first swing: the price rolls down, the bell is let go
const PACE = 0.8
const CLEAR = 140 // the arrow leaves, the price rolls back
const SWING: Track<number> = [[KNOCK, 0, SOFT], ...springTurn(0, DROP, PACE, -12)]
const RING: Track<number> = [[DROP - 8, 0, SOFT], ...springTurn(0, DROP + 2, 0.85, 18)]

const digit = (n: number) => numeral(n, PRICE[0] - DIGIT.w / 2, PRICE[1] - DIGIT.h / 2, DIGIT.w, DIGIT.h)

const priceDrop: Icon = {
  name: 'price-drop',
  frames: 180,
  still: 112,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [180, 140], s: [92, 92], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    {
      id: 'tag',
      parent: 'face',
      a: PIN,
      p: PIN,
      m: { r: SWING },
      shapes: [
        { d: PRICE_TAG, fill: 'main', depth: 1 },
        { d: ellipse(0, 84, 16), fill: 'white', depth: 0.3 },
        { d: ellipse(0, 84, 6), fill: 'ink', line: false },
        { d: line(PIN, [0, 84]), line: 6, round: true },
        { d: rect(PRICE[0] - 48, PRICE[1] - 46, 96, 92, 14), fill: 'white', depth: 0.3 },
        { d: [[DROP - 4, digit(8), SNAP], [DROP + 8, digit(5), 0], [CLEAR, digit(5), SNAP], [CLEAR + 12, digit(8)]], line: 8 },
      ],
    },
    // the arrow chip on the tag's corner, trailing the swing a beat
    {
      parent: 'tag',
      a: ARROW,
      p: ARROW,
      m: [...popIn(DROP, CLEAR + 4), { r: SWING, at: 5, k: 0.6 }],
      shapes: [
        { d: ellipse(ARROW[0], ARROW[1], 36), fill: 'gold', depth: 0.7 },
        { d: line([ARROW[0], ARROW[1] - 18], [ARROW[0], ARROW[1] + 16]), line: 7, round: true },
        { d: line([ARROW[0] - 14, ARROW[1] + 2], [ARROW[0], ARROW[1] + 17], [ARROW[0] + 14, ARROW[1] + 2]), line: 7, round: true },
      ],
    },
    { parent: 'root', shapes: [{ d: ellipse(0, 0, 12), fill: 'grey', depth: 0.6 }] },
    // the bell: let go on the drop, rings through rest on the spring
    { id: 'bellRoot', parent: 'root', p: [236, 30], s: [56, 56], shapes: [] },
    wave('bellRoot', [0, 10], 178, DROP - 8, -24, 14),
    { id: 'bellFace', parent: 'bellRoot', tilt: FACE, shapes: [] },
    {
      id: 'bell',
      parent: 'bellFace',
      a: HANG,
      p: HANG,
      m: { r: RING },
      shapes: [
        { d: ring(0, -116, 22, 9), fill: 'gold', depth: 0.6 },
        { d: BELL, fill: 'gold', depth: 1 },
        { d: BELL_LIP, fill: 'gold', depth: 1 },
      ],
    },
    { parent: 'bell', a: [0, 30], p: [0, 30], m: { r: RING, at: 5, k: 0.5 }, shapes: [{ d: ellipse(0, 112, 24), fill: 'main', depth: 0.8 }] },
    glow('root', [-110, 200], 22, popIn(DROP + 6, CLEAR - 8)),
    glow('root', [262, 210], 16, popIn(DROP + 12, CLEAR - 2)),
  ],
}

export default priceDrop
