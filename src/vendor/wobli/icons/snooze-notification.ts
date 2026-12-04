// Snooze Notification
import { EASY } from '../motions.ts'
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A notification card lies on the desk. It swipes away to the right, shrinking as it goes, and a clock pops up where it was; the clock's hand
// sweeps a full turn while two z's drift off it. The clock shrinks back into the spot, and the card slides home along the
// path it left on, growing back, back in time for a long still hold.
const CARD = { x: -150, y: -58, w: 300, h: 116 }
const SWIPE: Vec = [170, 0]
const AWAY = 12 // the swipe starts
const TRAVEL = 26
const CLOCK_IN = AWAY + 16 // the clock pops up as the card clears
const TURN = CLOCK_IN + 12 // the hand starts its sweep
const SWEEP = 56
const CLOCK_OUT = TURN + SWEEP + 4
const HOME = CLOCK_OUT + 6 // the card slides back

// the z's: an ink stroke each
const zed = ([x, y]: Vec, s: number) => line([x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s])

const snoozeNotification: Icon = {
  name: 'snooze-notification',
  frames: 180,
  still: 80,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [104, 104], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the clock, standing where the card lay
    { id: 'clock', parent: 'face', s: popScale(CLOCK_IN, CLOCK_OUT), shapes: [] },
    {
      parent: 'clock',
      shapes: [
        { d: ellipse(0, 0, 84), fill: 'deep', depth: 1 },
        { d: ellipse(0, 0, 62), fill: 'white', depth: 0.2 },
        ...[0, 90, 180, 270].map((a): Shape => {
          const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]
          return { d: line([c * 44, s * 44], [c * 52, s * 52]) }
        }),
        { d: line([0, 0], [26, 10]), line: 7, round: true },
      ],
    },
    { parent: 'clock', m: { r: [[TURN, 0, EASY], [TURN + SWEEP, 360, 0], [CLOCK_OUT + 32, 0]] }, shapes: [{ d: line([0, 0], [0, -40]), line: 7, round: true }] },
    { parent: 'clock', shapes: [{ d: ellipse(0, 0, 8), fill: 'ink', line: false }] },
    // two z's drift up off the clock's shoulder, the second a few frames behind
    ...[0, 1].map((i) => ({
      parent: 'root',
      a: [96 + i * 34, -96 - i * 40] as Vec,
      p: [96 + i * 34, -96 - i * 40] as Vec,
      m: [{ p: outAndBack<Vec>([0, 0], [8, -14], TURN + i * 6, 30, CLOCK_OUT - 14, 14) }, ...popIn(TURN + i * 6, CLOCK_OUT - 10 + i * 2)],
      shapes: [{ d: zed([96 + i * 34, -96 - i * 40], 12 - i * 3), line: 6, round: true }],
    })),
    // the card: swipes off to the right, comes back along the same path
    {
      parent: 'face',
      a: [0, 0],
      m: { p: outAndBack<Vec>([0, 0], SWIPE, AWAY, TRAVEL, HOME, TRAVEL + 4), s: outAndBack<Vec>([100, 100], [0, 0], AWAY + 4, TRAVEL - 4, HOME, TRAVEL) },
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'white', depth: 1 },
        { d: rect(CARD.x + 20, CARD.y + 22, 72, 72, 18), fill: 'main', depth: 0.5 },
        { d: ellipse(CARD.x + 56, CARD.y + 58, 14), fill: 'white', depth: 0.2 },
        { d: line([CARD.x + 114, CARD.y + 42], [CARD.x + 236, CARD.y + 42]), line: 8, round: true },
        { d: line([CARD.x + 114, CARD.y + 76], [CARD.x + 270, CARD.y + 76]) },
      ],
    },
    glow('root', [-150, -110], 20, popIn(HOME + TRAVEL, HOME + TRAVEL + 18)),
  ],
}

export default snoozeNotification
