// Customer Survey
import { ellipse, line, pill, rect, star } from '../engine.ts'
import { EXT, FACE, LINE, check, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A survey form lies on the table: a choice question, a row of stars and a submit button. The second choice gets picked,
// four stars fill gold one after another, and the submit button sinks under a tap and turns into a check on a green
// button with a sparkle. After the hold the answers clear, last first, and the button goes back to submit.
const FORM = { x: -150, y: -186, w: 300, h: 372 }
const CHOICES = [-96, -56, -16] // each option's row
const PICK = 1
const STARS = [-104, -52, 0, 52, 104]
const STAR_Y = 54
const FILLED = 4
const BUTTON: Vec = [0, 132]

const CHOOSE = 10 // the second option is picked
const RATE = CHOOSE + 14 // the first star fills
const RATE_GAP = 7
const TAP = RATE + RATE_GAP * (FILLED - 1) + 12 // the submit button sinks
const SENT = TAP + 8 // and turns green with a check
const CLEAR = 132 // the answers clear, last first
const CLEAR_GAP = 3

const option = (y: number, i: number): ReadonlyArray<Shape> => [
  { d: ellipse(FORM.x + 40, y, 13), fill: 'white', line: 4 },
  { d: line([FORM.x + 66, y], [FORM.x + 66 + [130, 170, 110][i], y]), line: 5, round: true },
]

const filled = (x: number, i: number): Layer => {
  const c: Vec = [x, STAR_Y]
  return { parent: 'form', a: c, p: c, s: popScale(RATE + i * RATE_GAP, CLEAR + (FILLED - 1 - i) * CLEAR_GAP), shapes: [{ d: star(x, STAR_Y, 22, 0.48, 5, 3), fill: 'gold', depth: 0.4 }] }
}

const customerSurvey: Icon = {
  name: 'customer-survey',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [94, 94], shapes: [] },
    {
      id: 'form',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(FORM.x, FORM.y, FORM.w, FORM.h, 26), fill: 'white', depth: 1 },
        { d: pill(FORM.x + 26, FORM.y + 24, 150, 18), fill: 'deep', line: 4 },
        ...CHOICES.flatMap(option),
        { d: line([FORM.x + 26, 18], [FORM.x + 150, 18]), line: 5, round: true },
        ...STARS.map((x): Shape => ({ d: star(x, STAR_Y, 22, 0.48, 5, 3), fill: 'tint', line: 4 })),
      ],
    },
    // the picked option's dot
    { parent: 'form', a: [FORM.x + 40, CHOICES[PICK]], p: [FORM.x + 40, CHOICES[PICK]], s: popScale(CHOOSE, CLEAR + FILLED * CLEAR_GAP + 4), shapes: [{ d: ellipse(FORM.x + 40, CHOICES[PICK], 7), fill: 'main', line: false }] },
    ...STARS.slice(0, FILLED).map(filled),
    // the submit button: sinks under the tap; a green button with a check grows over it
    {
      id: 'button',
      parent: 'form',
      a: BUTTON,
      p: BUTTON,
      s: outAndBack<Vec>([100, 100], [88, 88], TAP, 5, TAP + 6, 5),
      shapes: [{ d: pill(BUTTON[0] - 100, BUTTON[1] - 26, 200, 52), fill: 'main', depth: 0.6 }, { d: line([BUTTON[0] - 34, BUTTON[1]], [BUTTON[0] + 34, BUTTON[1]]), line: 6, round: true }],
    },
    {
      parent: 'button',
      a: BUTTON,
      p: BUTTON,
      s: outAndBack<Vec>([0, 100], [100, 100], SENT, 12, CLEAR - 10, 12),
      ip: SENT,
      op: CLEAR + 2,
      shapes: [{ d: pill(BUTTON[0] - 100, BUTTON[1] - 26, 200, 52), fill: 'ok', depth: 0.6 }, { d: check(BUTTON, 30), line: 7 }],
    },
    glow('root', [176, -190], 24, popIn(SENT + 6, CLEAR - 14)),
    glow('root', [-200, 120], 15, popIn(SENT + 12, CLEAR - 10)),
  ],
}

export default customerSurvey
