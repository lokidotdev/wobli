// Creator Collab
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// Two creator cards lie apart on the table. They slide in toward each other, the second a beat behind, and a link pops
// between them as they meet. Below, the reach counter rolls up digit by digit and its arrow badge swells. After the hold
// the counter rolls back, the link goes and the cards slide apart again.
const CARD = { w: 150, h: 170 }
const LEFT = -196
const RIGHT = 46
const GAP = 34 // how far each card slides in
const LINK: Vec = [0, -20]
const COUNT_Y = 132
const DIGIT = { w: 26, h: 44 }

const MEET = 10 // the cards set off
const MEET_LEN = 22
const LAG = 5
const LINKED = MEET + MEET_LEN + LAG
const ROLL = LINKED + 6 // the counter starts rolling
const STEP = 10
const APART = 136 // the cards slide back
const UNROLL = APART - 14

// the counter's digits after every roll: 128 up to 940
const STEPS = [
  [1, 3, 6, 9],
  [2, 7, 1, 4],
  [8, 5, 3, 0],
]

const digit = (steps: ReadonlyArray<number>, x: number): Shape => {
  const d = (n: number) => numeral(n, x, COUNT_Y - DIGIT.h / 2, DIGIT.w, DIGIT.h)
  const keys: Array<Key<string>> = [[0, d(steps[0])]]
  steps.slice(1).forEach((n, i) => keys.push([ROLL + i * STEP, d(steps[i]), SOFT], [ROLL + i * STEP + 6, d(n), 0]))
  keys.push([UNROLL, d(steps[steps.length - 1]), IN], [UNROLL + 10, d(steps[0])])
  return { d: keys, line: 6 }
}

const card = (x: number, fill: Shape['fill'], to: number, lag: number): Layer => {
  const cx = x + CARD.w / 2
  const slide: Track<Vec> = outAndBack<Vec>([0, 0], [to, 0], MEET + lag, MEET_LEN, APART + (lag ? 0 : LAG), MEET_LEN)
  return {
    parent: 'face',
    p: slide,
    shapes: [
      { d: rect(x, -110, CARD.w, CARD.h, 22), fill: 'white', depth: 0.8 },
      { d: ellipse(cx, -50, 30), fill, depth: 0.4 },
      { d: poly([[cx - 46, 14], [cx - 40, -16], [cx + 40, -16], [cx + 46, 14]], [6, 18, 18, 6]), fill, depth: 0.4 },
      { d: line([x + 24, 36], [x + CARD.w - 24, 36]), round: true },
    ],
  }
}

const creatorCollab: Icon = {
  name: 'creator-collab',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 248], s: [92, 92], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        // the counter's plate, with its arrow badge
        { d: rect(-150, COUNT_Y - 40, 300, 80, 22), fill: 'deep', depth: 0.6 },
        { d: rect(-136, COUNT_Y - 28, 260, 56, 14), fill: 'white', depth: 0.2 },
      ],
    },
    {
      parent: 'face',
      a: [-100, COUNT_Y],
      p: [-100, COUNT_Y],
      s: outAndBack<Vec>([100, 100], [124, 124], ROLL, 8, ROLL + STEP * 3, 10),
      shapes: [
        { d: ellipse(-100, COUNT_Y, 20), fill: 'ok', depth: 0.4 },
        { d: poly([[-100, COUNT_Y - 12], [-90, COUNT_Y], [-110, COUNT_Y]], 2), fill: 'white', line: 3 },
        { d: line([-100, COUNT_Y - 2], [-100, COUNT_Y + 11]), line: 4 },
      ],
    },
    { parent: 'face', shapes: STEPS.map((steps, i) => digit(steps, -44 + i * (DIGIT.w + 16))) },
    card(LEFT, 'main', GAP, 0),
    card(RIGHT, 'gold', -GAP, LAG),
    // the link: two rings joined across the gap where the cards meet
    {
      parent: 'face',
      a: LINK,
      p: LINK,
      s: popScale(LINKED - 2, APART - 4),
      shapes: [
        { d: pill(LINK[0] - 38, LINK[1] - 14, 46, 28), fill: 'white', line: 6, depth: 0.4 },
        { d: pill(LINK[0] - 8, LINK[1] - 14, 46, 28), fill: 'white', line: 6, depth: 0.4 },
        { d: pill(LINK[0] - 24, LINK[1] - 4, 18, 8), fill: 'ink', line: false },
        { d: pill(LINK[0] + 6, LINK[1] - 4, 18, 8), fill: 'ink', line: false },
      ],
    },
    glow('root', [176, -180], 24, popIn(LINKED + 2, APART - 10)),
    glow('root', [-200, -120], 15, popIn(LINKED + 8, APART - 6)),
  ],
}

export default creatorCollab
