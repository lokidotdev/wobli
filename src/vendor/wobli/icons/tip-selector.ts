// Tip Selector
import { ellipse, line, pill, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, facePoint, glow, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A checkout card offers three tip chips under the bill. They light up one after another as the pointer glides in, and it
// taps the last: that chip sinks and fills with colour, and the total's last digit rolls up. After a hold the chip empties,
// the total rolls back and the pointer leaves the way it came.
const CARD = { x: -150, y: -160, w: 300, h: 320 }
const CHIP_Y = -24
const CHIP_W = 84
const CHIP_H = 52
const CHIPS = [-132, -42, 48] // each chip's left edge
const TIPS = [10, 15, 20]
const PICK = 2
const TOTAL = { x: CARD.x + 18, y: 62, w: CARD.w - 36, h: 64 }
const DIGIT = { w: 18, h: 30 }
const LIGHT = 10 // the first chip lights
const STAGGER = 8
const ARRIVE = LIGHT + STAGGER * 2 + 16 // the pointer lands
const TAP = ARRIVE + 4 // the chip sinks and fills
const ROLL = TAP + 6 // the total rolls up
const CLEAR = 140 // the chip empties, the total rolls back
const LEAVE = 132 // the pointer leaves
const centre = (i: number): Vec => [CHIPS[i] + CHIP_W / 2, CHIP_Y + CHIP_H / 2]

// a two digit percentage, a small percent sign after it, centred on the chip
const percent = (i: number): ReadonlyArray<Shape> => {
  const [cx, cy] = centre(i)
  const x = cx - 30
  const y = cy - DIGIT.h / 2 + 2
  const [a, b] = [Math.floor(TIPS[i] / 10), TIPS[i] % 10]
  return [
    { d: numeral(a, x, y, DIGIT.w * 0.5, DIGIT.h * 0.9), line: 4, round: true },
    { d: numeral(b, x + 14, y, DIGIT.w * 0.8, DIGIT.h * 0.9), line: 4, round: true },
    { d: line([x + 48, y + 2], [x + 38, y + DIGIT.h * 0.9 - 2]), line: 3.5, round: true },
    { d: ellipse(x + 39, y + 5, 3.5), fill: 'ink', line: false },
    { d: ellipse(x + 48, y + DIGIT.h * 0.9 - 5, 3.5), fill: 'ink', line: false },
  ]
}

const chip = (i: number): Layer => ({
  parent: 'face',
  a: centre(i),
  p: centre(i),
  m: i === PICK
    ? { p: outAndBack<Vec>([0, 0], [0, 6], TAP - 2, 6, TAP + 6, 10) }
    : { s: outAndBack<Vec>([100, 100], [110, 110], LIGHT + i * STAGGER, 6, LIGHT + i * STAGGER + 6, 10) },
  shapes: [{ d: pill(CHIPS[i], CHIP_Y, CHIP_W, CHIP_H), fill: 'white', depth: 0.6 }, ...percent(i)],
})

// the total's digits sit at the left of its bar, clear of the pointer; the last rolls 4 to 8 on the tip
const digit = (n: number, k: number) => numeral(n, TOTAL.x + 28 + k * 30, TOTAL.y + (TOTAL.h - DIGIT.h) / 2, DIGIT.w, DIGIT.h)

const tipSelector: Icon = {
  name: 'tip-selector',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [246, 258], s: [100, 100], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'paper', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 44, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 36], [CARD.x + 118, CARD.y + 36]), line: 7 },
        { d: line([CARD.x + 24, CARD.y + 90], [CARD.x + 120, CARD.y + 90]), line: 4 },
        { d: line([CARD.x + CARD.w - 84, CARD.y + 90], [CARD.x + CARD.w - 24, CARD.y + 90]), line: 4 },
        { d: rect(TOTAL.x, TOTAL.y, TOTAL.w, TOTAL.h, 18), fill: 'white', depth: 0.5 },
        { d: line([TOTAL.x + 112, TOTAL.y + TOTAL.h / 2], [TOTAL.x + TOTAL.w - 28, TOTAL.y + TOTAL.h / 2]), line: 7 },
        { d: digit(2, 0), line: 6, round: true },
      ],
    },
    { parent: 'face', shapes: [{ d: [[ROLL, digit(4, 1), SNAP], [ROLL + 10, digit(8, 1), 0], [CLEAR, digit(8, 1), SNAP], [CLEAR + 10, digit(4, 1)]], line: 6, round: true }] },
    ...[0, 1, 2].map(chip),
    // the chosen chip fills: a coloured copy grows out of its middle on the tap
    {
      parent: 'face',
      a: centre(PICK),
      p: centre(PICK),
      s: popScale(TAP, CLEAR - 4),
      m: { p: outAndBack<Vec>([0, 0], [0, 6], TAP - 2, 6, TAP + 6, 10) },
      shapes: [{ d: pill(CHIPS[PICK] + 3, CHIP_Y + 3, CHIP_W - 6, CHIP_H - 6), fill: 'main', depth: 0.6 }, ...percent(PICK)],
    },
    {
      parent: 'root',
      m: { p: outAndBack<Vec>([150, 130], facePoint(centre(PICK)[0] + 6, centre(PICK)[1] + 10), LIGHT + STAGGER * 2 - 6, 22, LEAVE, 22), s: popScale(LIGHT + STAGGER * 2 - 10, LEAVE + 14) },
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [-186, -150], 20, popIn(ROLL + 4, CLEAR - 16)),
    glow('root', [180, -130], 15, popIn(ROLL + 10, CLEAR - 10)),
  ],
}

export default tipSelector
