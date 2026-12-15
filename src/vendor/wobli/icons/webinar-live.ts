// Webinar Live
import { ellipse, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LAP, LINE, glow, laptop, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Vec } from '../engine.ts'

// A laptop shows a speaker on screen. The LIVE badge pops on in the corner and pulses; attendees pop up one after another
// in a grid beside the speaker, and the count under them rolls up with each. After the hold the attendees leave last
// first, the count rolls back and the badge goes.
const SPEAKER: Vec = [LAP.x + 76, LAP.y + 86]
const BADGE: Vec = [LAP.x + 44, LAP.y + 22]
const ROW_X = [LAP.x + 150, LAP.x + 186]
const ROW_Y = [LAP.y + 26, LAP.y + 62]
const COUNT = { x: LAP.x + 146, y: LAP.y + 90, w: 14, h: 26 }

const LIVE = 8 // the badge pops on
const JOIN = LIVE + 12 // the first attendee pops up
const GAP = 8
const SEATS = 4
const LEAVE = 136
const PULSES = [LIVE + 20, LIVE + 50, LIVE + 80]

// the count's two digits after each attendee joins: 12, then 24, 37, 48
const TENS = [0, 1, 2, 3, 4]
const ONES = [0, 2, 4, 7, 8]
const counter = (steps: ReadonlyArray<number>, x: number): Shape => {
  const d = (n: number) => numeral(n, x, COUNT.y, COUNT.w, COUNT.h)
  const keys: Array<Key<string>> = [[0, d(steps[0])]]
  for (let i = 0; i < SEATS; i++) keys.push([JOIN + i * GAP, d(steps[i]), SOFT], [JOIN + i * GAP + 4, d(steps[i + 1]), 0])
  keys.push([LEAVE, d(steps[SEATS]), IN], [LEAVE + 10, d(steps[0])])
  return { d: keys, line: 4 }
}

const attendee = (i: number): Layer => {
  const c: Vec = [ROW_X[i % 2], ROW_Y[Math.floor(i / 2)]]
  return {
    parent: 'screen',
    a: c,
    p: c,
    s: popScale(JOIN + i * GAP, LEAVE + (SEATS - 1 - i) * 3),
    shapes: [
      { d: rect(c[0] - 15, c[1] - 15, 30, 30, 8), fill: (['gold', 'ok', 'white', 'main'] as const)[i], depth: 0.3 },
      { d: ellipse(c[0], c[1] - 3, 6), fill: 'white', line: 3 },
    ],
  }
}

const webinarLive: Icon = {
  name: 'webinar-live',
  frames: 180,
  still: JOIN + GAP * SEATS + 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 290], s: [124, 124], shapes: [] },
    { id: 'screen', parent: 'root', tilt: FACE, shapes: laptop('deep') },
    // the speaker
    {
      parent: 'screen',
      shapes: [
        { d: poly([[SPEAKER[0] - 44, LAP.y + LAP.h], [SPEAKER[0] - 38, SPEAKER[1] + 6], [SPEAKER[0] + 38, SPEAKER[1] + 6], [SPEAKER[0] + 44, LAP.y + LAP.h]], [0, 18, 18, 0]), fill: 'main', depth: 0.3 },
        { d: ellipse(SPEAKER[0], SPEAKER[1] - 24, 22), fill: 'main', depth: 0.3 },
      ],
    },
    ...Array.from({ length: SEATS }, (_, i) => attendee(i)),
    { parent: 'screen', shapes: [counter(TENS, COUNT.x), counter(ONES, COUNT.x + COUNT.w + 8)] },
    // the LIVE badge: pops on, pulses, goes
    {
      parent: 'screen',
      a: BADGE,
      p: BADGE,
      s: popScale(LIVE, LEAVE + 10),
      m: PULSES.map((t) => ({ s: outAndBack<Vec>([100, 100], [114, 114], t, 6, t + 8, 8) })),
      shapes: [{ d: pill(BADGE[0] - 30, BADGE[1] - 12, 60, 24), fill: 'hot', depth: 0.4 }, { d: ellipse(BADGE[0] - 15, BADGE[1], 5), fill: 'white', line: 2 }, { d: pill(BADGE[0] - 4, BADGE[1] - 3, 24, 6), fill: 'white', line: 2 }],
    },
    glow('root', [150, -190], 22, popIn(JOIN + GAP * SEATS, LEAVE - 10)),
    glow('root', [-170, -60], 15, popIn(JOIN + GAP * SEATS + 6, LEAVE - 6)),
  ],
}

export default webinarLive
