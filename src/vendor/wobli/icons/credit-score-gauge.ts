// Credit Score Gauge
import { at, ellipse, poly, rect } from '../engine.ts'
import { IN, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, popIn, sector } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track } from '../engine.ts'

// A credit score card: a half dial banded red, amber and green, its needle resting down in the red over a low score. The needle
// climbs up through the bands on a spring and settles in the green, the score counting up along with it, and a sparkle lands.
// After the hold the needle eases back down to the red and the score with it.
const REST = 196 // the needle at rest, degrees clockwise from three o'clock: low in the red
const TOP = 312 // where it settles, in the green
const REV = 12 // the needle starts up
const SETTLED = REV + 70
const BACK = 128
const BACK_LEN = 36
const LOW = 480 // the score at rest
const HIGH = 780 // and where it settles
const DIAL_Y = 16 // the dial's middle on the card

const TURN: Track<number> = [...springTurn(TOP, REV, 0.8, REST), [BACK, TOP, IN], [BACK + BACK_LEN, REST]]
const score = (f: number) => Math.round(LOW + ((at(TURN, f) - REST) / (TOP - REST)) * (HIGH - LOW))
const FLIPS = Array.from({ length: 180 }, (_, f) => f).filter((f) => f === 0 || score(f) !== score(f - 1))
const DIGIT = { y: DIAL_Y + 42, w: 24, h: 40 }
const digitTrack = (x: number, place: (n: number) => number): Track<string> => {
  const keys = FLIPS.map((f): Key<string> => [f, numeral(place(Math.max(0, Math.min(999, score(f)))), x, DIGIT.y, DIGIT.w, DIGIT.h), 0])
  return keys.filter((k, i) => i === 0 || k[1] !== keys[i - 1][1])
}

const band = (from: number, to: number, fill: Shape['fill']): Shape => ({ d: sector(104, 140, from, to), fill, depth: 0.3 })

// the needle, pointing at three o'clock about the dial's middle; the layer turns it
const needle: Layer = {
  parent: 'dial',
  r: TURN,
  shapes: [
    { d: poly([[0, -11], [118, 0], [0, 11]], 3), fill: 'ink', depth: 0.4 },
    { d: ellipse(0, 0, 18), fill: 'main', depth: 0.5 },
  ],
}

const creditScoreGauge: Icon = {
  name: 'credit-score-gauge',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-180, -150, 360, 280, 28), fill: 'white', depth: 1 },
        { d: rect(-62, DIGIT.y - 12, 124, DIGIT.h + 24, 14), fill: 'paper', depth: 0.2 },
        { d: digitTrack(-46, (n) => Math.floor(n / 100)), line: 6 },
        { d: digitTrack(-12, (n) => Math.floor(n / 10) % 10), line: 6 },
        { d: digitTrack(22, (n) => n % 10), line: 6 },
      ],
    },
    {
      id: 'dial',
      parent: 'card',
      p: [0, DIAL_Y],
      shapes: [band(180, 240, 'hot'), band(240, 300, 'gold'), band(300, 360, 'ok')],
    },
    needle,
    glow('root', [190, -170], 22, popIn(SETTLED - 30, BACK - 8)),
    glow('root', [-200, -80], 15, popIn(SETTLED - 24, BACK - 2)),
  ],
}

export default creditScoreGauge
