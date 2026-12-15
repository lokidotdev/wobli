// Fuel Tracker
import { at, ellipse, line, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, arcBand, coin, glow, numeral, outAndBack, polar, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A fuel gauge sits beside the cost card. As the tank fills the needle climbs from E to F with the green band growing behind
// it, and the price on the card counts up in step, a digit flipping each time the needle passes a mark. When the tank is full
// a sparkle lands. After the hold the needle eases back to E and the price counts back to nothing.
const GAUGE: Vec = [-86, -40] // the gauge's centre on the face
const CARD = { x: 26, y: 22, w: 188, h: 116 }
const E = 180 // the needle at empty, degrees clockwise from three o'clock
const SPAN = 180 // empty to full, over the top
const COST = 48 // the price at full

const FILL = 14 // the needle starts to climb
const FILL_LEN = 62
const FULL = FILL + FILL_LEN
const DRAIN = 128 // it eases back to empty
const DRAIN_LEN = 30
const RISE: Track<number> = outAndBack(0, SPAN, FILL, FILL_LEN, DRAIN, DRAIN_LEN)

const dial = (deg: number, r: number): Vec => {
  const [x, y] = polar(deg, r)
  return [GAUGE[0] + x, GAUGE[1] + y]
}

// the band behind the needle, keyed every other frame off it so it stays with the needle
const band = (v: number) => arcBand(GAUGE, 64, 86, E, E + Math.max(v, 1))
const BAND: Track<string> = Array.from({ length: 91 }, (_, i): Key<string> => [i * 2, band(at(RISE, i * 2))])

// the price, flipped on each frame the needle's reading changes
const reading = (f: number) => Math.round((at(RISE, f) / SPAN) * COST)
const FLIPS = Array.from({ length: 180 }, (_, f) => f).filter((f) => f === 0 || reading(f) !== reading(f - 1))
const DIGIT = { y: CARD.y + 38, w: 24, h: 40 }
const digitTrack = (x: number, place: (n: number) => number): Track<string> => {
  const keys = FLIPS.map((f): Key<string> => [f, numeral(place(reading(f)), x, DIGIT.y, DIGIT.w, DIGIT.h), 0])
  return keys.filter((k, i) => i === 0 || k[1] !== keys[i - 1][1])
}

const ticks: ReadonlyArray<Shape> = Array.from({ length: 5 }, (_, i): Shape => {
  const deg = E + (i * SPAN) / 4
  return { d: line(dial(deg, i % 2 ? 94 : 92), dial(deg, 104)), line: 5, round: true }
})

// E and F in ink just under either end of the scale
const [EX, EY] = dial(E - 18, 76)
const [FX, FY] = dial(E + SPAN + 18, 76)
const LETTERS: ReadonlyArray<Shape> = [
  { d: line([EX + 8, EY - 10], [EX - 4, EY - 10], [EX - 4, EY + 10], [EX + 8, EY + 10]), line: 4 },
  { d: line([EX - 4, EY], [EX + 6, EY]), line: 4 },
  { d: line([FX + 6, FY - 10], [FX - 6, FY - 10], [FX - 6, FY + 10]), line: 4 },
  { d: line([FX - 6, FY], [FX + 4, FY]), line: 4 },
]

const fuelTracker: Icon = {
  name: 'fuel-tracker',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: ellipse(GAUGE[0], GAUGE[1], 132), fill: 'deep', depth: 1 },
        { d: ellipse(GAUGE[0], GAUGE[1], 114), fill: 'white', depth: 0.3 },
        { d: band(SPAN), fill: 'grey', depth: 0.15 },
        ...ticks,
        ...LETTERS,
        // the pump glyph under the hub
        { d: rect(GAUGE[0] - 12, GAUGE[1] + 46, 24, 30, 5), fill: 'gold', depth: 0.3 },
        { d: line([GAUGE[0] + 12, GAUGE[1] + 54], [GAUGE[0] + 20, GAUGE[1] + 54], [GAUGE[0] + 20, GAUGE[1] + 72]), line: 4 },
      ],
    },
    { parent: 'face', shapes: [{ d: BAND, fill: 'ok', depth: 0.2 }] },
    {
      parent: 'face',
      a: GAUGE,
      p: GAUGE,
      r: RISE,
      shapes: [
        { d: poly([dial(E - 90, 8), dial(E, 98), dial(E + 90, 8), dial(E + 180, 18)], [4, 3, 4, 6]), fill: 'hot', depth: 0.6 },
        { d: ellipse(GAUGE[0], GAUGE[1], 18), fill: 'white', depth: 0.8 },
      ],
    },
    // the cost card in front: a coin and the running price
    {
      parent: 'face',
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 20), fill: 'white', depth: 1 },
        { d: line([CARD.x + 22, CARD.y + 22], [CARD.x + 92, CARD.y + 22]), line: 6, round: true },
        { d: digitTrack(CARD.x + 96, (n) => Math.floor(n / 10)), line: 7 },
        { d: digitTrack(CARD.x + 134, (n) => n % 10), line: 7 },
      ],
    },
    { parent: 'face', p: [CARD.x + 48, CARD.y + 72], shapes: coin(26, 0.5) },
    glow('root', [-220, -200], 22, popIn(FULL, DRAIN - 8)),
    glow('root', [200, -90], 15, popIn(FULL + 6, DRAIN - 2)),
  ],
}

export default fuelTracker
