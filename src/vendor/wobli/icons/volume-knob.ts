// Volume Knob
import { bezier, ellipse, pill, rect } from '../engine.ts'
import { EASY } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A speaker lies on the table, its knob turned all the way down. The knob turns up through three quarters of a turn; the
// level dots round it light one after another as the pointer passes them, and the sound bars beside it rise in step, the
// short ones first. A sparkle lands when it reaches the top. After the hold it turns back down the same way, the dots going
// out and the bars falling behind it.
const KNOB: Vec = [-84, 4]
const DIAL = 96 // the level dots' radius
const FROM = 135 // the pointer's angle turned down, degrees clockwise from the right
const SWEEP = 270
const DOTS = 10

const TURN = 12 // the knob starts turning up
const LEN = 52
const TOP = TURN + LEN
const DOWN = 118 // it starts back down
const DOWN_LEN = 32 // so the last dot is out by the loop's end

// when the pointer passes a share of the sweep, on the same ease the knob turns on
const ease = bezier(...EASY)
const passes = (share: number, start: number, len: number, back = false) => {
  let t = 0
  while (t < 1 && (back ? 1 - ease(t) > share : ease(t) < share)) t += 0.01
  return Math.round(start + t * len)
}

const dot = (i: number): Layer => {
  const share = i / (DOTS - 1)
  const deg = ((FROM + share * SWEEP) * Math.PI) / 180
  const c: Vec = [KNOB[0] + Math.cos(deg) * DIAL, KNOB[1] + Math.sin(deg) * DIAL]
  return {
    parent: 'deck',
    a: c,
    p: c,
    s: popScale(passes(share, TURN, LEN), passes(share, DOWN, DOWN_LEN, true)),
    shapes: [{ d: ellipse(c[0], c[1], 9), fill: 'gold', depth: 0.3 }],
  }
}

// the bars: their feet on one line, each rising when the knob reaches its share
const BAR_X = [44, 76, 108, 140]
const BAR_FOOT = 76
const BAR_H = [56, 88, 120, 152]
const bar = (x: number, i: number): Layer => {
  const foot: Vec = [x, BAR_FOOT]
  const share = (i + 1) / (BAR_X.length + 1)
  const up = passes(share, TURN, LEN)
  const down = passes(share, DOWN, DOWN_LEN, true)
  const s: Track<Vec> = outAndBack<Vec>([100, 14], [100, 100], up - 4, 14, down - 6, 12)
  return { parent: 'deck', a: foot, p: foot, s, shapes: [{ d: rect(x - 12, BAR_FOOT - BAR_H[i], 24, BAR_H[i], 6), fill: 'white', depth: 0.5 }] }
}

const volumeKnob: Icon = {
  name: 'volume-knob',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 262], s: [96, 96], shapes: [] },
    {
      id: 'deck',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-200, -128, 380, 256, 32), fill: 'main', depth: 1 },
        ...Array.from({ length: DOTS }, (_, i): Shape => {
          const deg = ((FROM + (i / (DOTS - 1)) * SWEEP) * Math.PI) / 180
          return { d: ellipse(KNOB[0] + Math.cos(deg) * DIAL, KNOB[1] + Math.sin(deg) * DIAL, 6), fill: 'tint', line: 3 }
        }),
        { d: ellipse(KNOB[0], KNOB[1], 70), fill: 'deep', depth: 0.3 },
        { d: pill(BAR_X[0] - 20, BAR_FOOT + 14, BAR_X[3] - BAR_X[0] + 40, 14), fill: 'deep', depth: 0.3 },
      ],
    },
    ...Array.from({ length: DOTS }, (_, i) => dot(i)),
    ...BAR_X.map(bar),
    // the knob: a tall cylinder on its collar, the pointer turning with it
    {
      parent: 'deck',
      a: KNOB,
      p: KNOB,
      r: [[TURN, FROM, EASY], [TOP, FROM + SWEEP, 0], [DOWN, FROM + SWEEP, EASY], [DOWN + DOWN_LEN, FROM]],
      shapes: [
        { d: ellipse(KNOB[0], KNOB[1], 56), fill: 'white', depth: 1.2 },
        { d: ellipse(KNOB[0], KNOB[1], 40), fill: 'grey', depth: 0.2 },
        { d: pill(KNOB[0] - 7, KNOB[1] - 7, 52, 14), fill: 'deep', depth: 0.3 }, // the pointer, drawn facing right
      ],
    },
    glow('root', [-200, -150], 24, popIn(TOP, DOWN - 8)),
    glow('root', [186, -150], 16, popIn(TOP + 6, DOWN - 4)),
  ],
}

export default volumeKnob
