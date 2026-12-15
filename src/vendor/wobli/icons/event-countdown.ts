// Event Countdown
import { line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, confetti, facePoint, glow, numeral, popIn } from '../parts.ts'
import type { Bit } from '../parts.ts'
import type { Icon, Key, Layer, Track, Vec } from '../engine.ts'

// A flip clock stands on its base, counting down the days: 03. The top flap of the ones card falls over its hinge and the
// day drops to 02, then 01, then 00; on the last flip confetti bursts out over the clock. After the hold the card flips
// once more and is back on 03 for the next countdown.
const CARD = { w: 120, h: 170 }
const CARDS = [-68, 68] // each card's centre
const DIGIT = { w: 60, h: 110 }
const DAYS = [3, 2, 1, 0]
const FLIPS = [16, 40, 64] // the ones card flips to each next day
const RESET = 150 // it flips back to the first day
const FLIP = 8 // frames for a flap to fall

const digitAt = (n: number, x: number) => numeral(n, x - DIGIT.w / 2, -DIGIT.h / 2, DIGIT.w, DIGIT.h)

// the ones digit: changes under the falling flap
const ONES: Track<string> = [
  [0, digitAt(DAYS[0], CARDS[1])],
  ...FLIPS.flatMap((t, i): ReadonlyArray<Key<string>> => [[t + FLIP / 2 - 1, digitAt(DAYS[i], CARDS[1]), 0], [t + FLIP / 2, digitAt(DAYS[i + 1], CARDS[1])]]),
  [RESET + FLIP / 2 - 1, digitAt(DAYS[3], CARDS[1]), 0],
  [RESET + FLIP / 2, digitAt(DAYS[0], CARDS[1])],
]

// the flap over the ones card's top half: swings down to the hinge and away on every flip
const flapScale = (t: number): ReadonlyArray<Key<Vec>> => [[t, [100, 0], SOFT], [t + FLIP / 2, [100, 100], IN], [t + FLIP, [100, 0], 0]]
const FLAP: Track<Vec> = [...FLIPS.flatMap(flapScale), ...flapScale(RESET)]

const card = (x: number): Layer => ({
  parent: 'clock',
  shapes: [
    { d: rect(x - CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 18), fill: 'white', depth: 0.6 },
  ],
})

const BITS: ReadonlyArray<Bit> = [
  [[-104, -42], 'main', 140],
  [[-72, -72], 'gold', -90],
  [[-24, -84], 'ok', 60],
  [[32, -84], 'hot', -120],
  [[80, -70], 'main', 90],
  [[109, -38], 'gold', -60],
]

const eventCountdown: Icon = {
  name: 'event-countdown',
  frames: 180,
  still: FLIPS[2] + 40,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 280], s: [94, 94], shapes: [] },
    // the clock: an upright frame on its base, two cards in it
    {
      id: 'clock',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-170, 104, 340, 36, 12), fill: 'deep', depth: 0.8 },
        { d: rect(-160, -120, 320, 230, 30), fill: 'main', depth: 1 },
      ],
    },
    ...CARDS.map(card),
    { parent: 'clock', shapes: [{ d: digitAt(0, CARDS[0]), line: 10 }, { d: ONES, line: 10 }] },
    // the falling flap, hinged on the card's middle
    { parent: 'clock', a: [CARDS[1], 0], p: [CARDS[1], 0], s: FLAP, shapes: [{ d: rect(CARDS[1] - CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h / 2, 18), fill: 'grey', depth: 0.2 }] },
    { parent: 'clock', shapes: CARDS.map((x) => ({ d: line([x - CARD.w / 2, 0], [x + CARD.w / 2, 0]), line: 5 })) },
    ...confetti('root', facePoint(20, -90), BITS, FLIPS[2] + FLIP / 2, RESET - 40),
    glow('root', [200, -170], 22, popIn(FLIPS[2] + 6, RESET - 12)),
    glow('root', [-206, 40], 15, popIn(FLIPS[2] + 12, RESET - 8)),
  ],
}

export default eventCountdown
