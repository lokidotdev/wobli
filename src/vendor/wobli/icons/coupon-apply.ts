// Coupon Apply
import { line, pill, rect } from '../engine.ts'
import { EASY, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Vec } from '../engine.ts'

// A checkout card shows a price and an empty coupon field. The code types itself in letter by letter behind a blinking
// caret; the apply button sinks under the tap, a red strike runs through the old price and the new, lower price drops into
// place beneath it in green. After a hold the new price lifts away, the strike undraws and the code clears.
const CARD = { x: -150, y: -146, w: 300, h: 292 }
const PRICE_Y = -60 // the old price's row
const NEW_Y = 8 // the new price's row
const FIELD = { x: CARD.x + 22, y: 64, w: 170, h: 52 }
const BUTTON = { x: FIELD.x + FIELD.w + 10, y: FIELD.y, w: 76, h: FIELD.h }
const CHARS = 5
const CHAR_W = 22
const DIGIT = { w: 18, h: 30 }
const TYPE = 8 // the first letter
const TYPE_STEP = 6
const TAP = TYPE + TYPE_STEP * CHARS + 8 // the button sinks
const STRIKE = TAP + 8
const DROP = STRIKE + 12 // the new price drops in
const LIFT = 124 // the new price lifts away
const CLEAR = LIFT + 14 // the code clears, last letter first
const typed = (i: number) => TYPE + i * TYPE_STEP
const charX = (i: number) => FIELD.x + 18 + i * CHAR_W

const digits = (a: number, b: number, x: number, y: number): ReadonlyArray<Shape> => [
  { d: numeral(a, x, y, DIGIT.w, DIGIT.h), line: 6, round: true },
  { d: numeral(b, x + 28, y, DIGIT.w, DIGIT.h), line: 6, round: true },
]
const OLD_X = CARD.x + CARD.w - 92
const NEW_X = OLD_X

const letter = (i: number): Layer => {
  const c: Vec = [charX(i) + 7, FIELD.y + FIELD.h / 2]
  return { parent: 'face', a: c, p: c, s: popScale(typed(i), CLEAR + (CHARS - 1 - i) * 3), shapes: [{ d: pill(c[0] - 7, c[1] - 11, 14, 22), fill: 'deep', line: false }] }
}

// the caret: steps along after each letter, back home as the code clears; blinks all the while
const caretSteps: Array<Key<Vec>> = [
  ...Array.from({ length: CHARS }, (_, i): ReadonlyArray<Key<Vec>> => [[typed(i), [(i + 1) * CHAR_W, 0], 0]]).flat(),
  [CLEAR, [CHARS * CHAR_W, 0], SOFT],
  [CLEAR + 24, [0, 0]],
]

const couponApply: Icon = {
  name: 'coupon-apply',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 262], s: [100, 100], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'white', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 44, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 36], [CARD.x + 118, CARD.y + 36]), line: 7 },
        { d: line([CARD.x + 26, PRICE_Y + DIGIT.h / 2], [CARD.x + 120, PRICE_Y + DIGIT.h / 2]), line: 5, round: true },
        ...digits(4, 8, OLD_X, PRICE_Y),
        { d: rect(FIELD.x, FIELD.y, FIELD.w, FIELD.h, 14), fill: 'paper', depth: 0.2 },
      ],
    },
    ...Array.from({ length: CHARS }, (_, i) => letter(i)),
    {
      parent: 'face',
      a: [FIELD.x + 12, FIELD.y + FIELD.h / 2],
      p: [FIELD.x + 12, FIELD.y + FIELD.h / 2],
      m: [{ p: caretSteps }, { s: [[0, [100, 100], 0], [18, [100, 0], 0], [36, [100, 100]]], loop: 36 }],
      shapes: [{ d: line([FIELD.x + 12, FIELD.y + 12], [FIELD.x + 12, FIELD.y + FIELD.h - 12]), line: 4 }],
    },
    // the apply button: sinks under the tap
    {
      parent: 'face',
      m: { p: outAndBack<Vec>([0, 0], [0, 6], TAP - 2, 6, TAP + 6, 10) },
      shapes: [
        { d: rect(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h, 14), fill: 'main', depth: 0.5 },
        { d: line([BUTTON.x + 22, BUTTON.y + BUTTON.h / 2], [BUTTON.x + BUTTON.w - 22, BUTTON.y + BUTTON.h / 2]), line: 5, round: true },
      ],
    },
    // the red strike through the old price: runs out from its left end
    {
      parent: 'face',
      a: [OLD_X - 12, PRICE_Y + DIGIT.h / 2 + 4],
      p: [OLD_X - 12, PRICE_Y + DIGIT.h / 2 + 4],
      r: -8,
      s: outAndBack<Vec>([0, 100], [100, 100], STRIKE, 10, LIFT + 12, 10),
      shapes: [{ d: pill(OLD_X - 12, PRICE_Y + DIGIT.h / 2, 74, 9), fill: 'hot', line: 4 }],
    },
    // the new price: drops into place beneath the old in a green pill
    {
      parent: 'face',
      a: [NEW_X + 23, NEW_Y + DIGIT.h / 2],
      p: [NEW_X + 23, NEW_Y + DIGIT.h / 2],
      m: { p: [[DROP, [0, -26], EASY], [DROP + 14, [0, 0], 0], [LIFT, [0, 0], EASY], [LIFT + 14, [0, -26]]] },
      s: popScale(DROP - 2, LIFT),
      shapes: [{ d: pill(NEW_X - 16, NEW_Y - 10, 78, DIGIT.h + 20), fill: 'ok', depth: 0.5 }, ...digits(3, 6, NEW_X, NEW_Y)],
    },
    glow('root', [180, -150], 20, popIn(DROP + 8, LIFT - 16)),
    glow('root', [-190, 40], 14, popIn(DROP + 14, LIFT - 10)),
  ],
}

export default couponApply
