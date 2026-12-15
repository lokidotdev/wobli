// Form Autofill
import { ellipse, line, pill, rect, star } from '../engine.ts'
import { EXT, FACE, LINE, check, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A blank form stands with three empty fields. A gold star chip pops onto its corner, and the fields fill themselves one
// after another, the text running in from the left with a sparkle landing at its end. With the last field filled the submit
// button fills green from the left and a check pops on it. After the hold the button empties, the text runs back out last
// field first, and the chip goes.
const CARD = { x: -120, y: -190, w: 240, h: 386 }
const LEFT = CARD.x + 26
const FIELDS: ReadonlyArray<readonly [number, number]> = [
  [-104, 150],
  [-24, 118],
  [56, 166],
] // each field's top and its text's length
const FIELD = { w: CARD.w - 52, h: 38 }
const BUTTON = { x: LEFT, y: 136, w: FIELD.w, h: 21 }
const CHIP: Vec = [CARD.x + CARD.w - 8, CARD.y + 6]

const CHIP_IN = 6
const FILL = 18 // the first field starts filling
const FILL_LEN = 14
const STEP = 16
const fillAt = (i: number) => FILL + i * STEP
const SUBMIT = fillAt(FIELDS.length - 1) + FILL_LEN + 4 // the button fills
const SUBMIT_LEN = 14
const DONE = SUBMIT + SUBMIT_LEN // the check pops
const CLEAR = 128 // the button empties
const ERASE = CLEAR + 8 // the text runs back out, last first
const CHIP_OUT = ERASE + 10

const textEnd = (i: number): Vec => [LEFT + 14 + FIELDS[i][1], FIELDS[i][0] + 20 + FIELD.h / 2]

const field = ([top, w]: (typeof FIELDS)[number], i: number): ReadonlyArray<Shape> => [
  { d: line([LEFT, top], [LEFT + 70, top]), line: 5, round: true },
  { d: rect(LEFT, top + 20, FIELD.w, FIELD.h, 10), fill: 'paper', depth: 0.25 },
  {
    d: line([LEFT + 14, top + 20 + FIELD.h / 2], [LEFT + 14 + w, top + 20 + FIELD.h / 2]),
    line: 6,
    round: true,
    trim: outAndBack(0, 1, fillAt(i), FILL_LEN, ERASE + (FIELDS.length - 1 - i) * 5, 10),
  },
]

// a small sparkle just past the end of a field's text as it lands
const spark = (i: number): Layer => {
  const [x, y] = facePoint(...textEnd(i))
  return glow('root', [x + 16, y - 16], 14, popIn(fillAt(i) + FILL_LEN - 2, fillAt(i) + FILL_LEN + 22))
}

const buttonFill = (w: number) => rect(BUTTON.x, BUTTON.y, Math.max(w, BUTTON.h), BUTTON.h * 2, BUTTON.h)

const formAutofill: Icon = {
  name: 'form-autofill',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [90, 90], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 24), fill: 'white', depth: 1 },
        { d: ellipse(LEFT + 20, CARD.y + 40, 20), fill: 'tint', depth: 0.3 },
        { d: line([LEFT + 54, CARD.y + 34], [LEFT + 140, CARD.y + 34]), line: 8, round: true },
        { d: line([LEFT + 54, CARD.y + 52], [LEFT + 110, CARD.y + 52]), line: 5, round: true },
        ...FIELDS.flatMap(field),
        { d: pill(BUTTON.x, BUTTON.y, BUTTON.w, BUTTON.h * 2), fill: 'grey', depth: 0.4 },
      ],
    },
    // the button fills from the left, a check popping on it
    { parent: 'face', ip: SUBMIT, op: CLEAR + SUBMIT_LEN, shapes: [{ d: outAndBack(buttonFill(0), buttonFill(BUTTON.w), SUBMIT, SUBMIT_LEN, CLEAR, SUBMIT_LEN), fill: 'ok', depth: 0.4 }] },
    {
      parent: 'face',
      a: [BUTTON.x + BUTTON.w / 2, BUTTON.y + BUTTON.h],
      p: [BUTTON.x + BUTTON.w / 2, BUTTON.y + BUTTON.h],
      s: popScale(DONE, CLEAR - 4),
      shapes: [{ d: check([BUTTON.x + BUTTON.w / 2, BUTTON.y + BUTTON.h], 30), line: 7, round: true }],
    },
    // the autofill chip on the corner
    {
      parent: 'face',
      a: CHIP,
      p: CHIP,
      s: popScale(CHIP_IN, CHIP_OUT),
      shapes: [
        { d: ellipse(CHIP[0], CHIP[1], 34), fill: 'gold', depth: 0.7 },
        { d: star(CHIP[0], CHIP[1] + 1, 18, 0.46, 4, 2), fill: 'white' },
      ],
    },
    ...FIELDS.map((_, i) => spark(i)),
    glow('root', [-210, -160], 20, popIn(DONE + 4, CLEAR - 10)),
  ],
}

export default formAutofill
