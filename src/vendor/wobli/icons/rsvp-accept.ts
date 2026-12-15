// RSVP Accept
import { line, pill, rect, star } from '../engine.ts'
import { CURSOR, EXT, FACE, LINE, check, confetti, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Bit } from '../parts.ts'
import type { Icon, Track, Vec } from '../engine.ts'

// An invitation card lies on the table with Yes and No buttons. The pointer glides in and taps Yes; the button sinks under
// it and turns into a check, and confetti bursts out over the card. The pointer leaves the way it came; after the hold the
// confetti is gone and the button goes back to Yes.
const CARD = { x: -170, y: -170, w: 340, h: 320 }
const YES: Vec = [-72, 100]
const NO: Vec = [80, 100]

const ARRIVE = 6 // the pointer sets off
const TAP = 30 // it taps Yes
const BURST = TAP + 6 // the button turns, confetti flies
const LEAVE = BURST + 8
const CLEAR = 136

const START: Vec = [120, 130]
const TO = facePoint(YES[0] + 10, YES[1] + 10)
const POINTER: Track<Vec> = outAndBack<Vec>([0, 0], [TO[0] - START[0], TO[1] - START[1]], ARRIVE, TAP - 4 - ARRIVE, LEAVE, 22)

const BITS: ReadonlyArray<Bit> = [
  [[-120, -50], 'main', 120],
  [[-90, -120], 'gold', -80],
  [[-10, -140], 'ok', 60],
  [[70, -120], 'hot', -100],
  [[130, -70], 'gold', 80],
  [[120, 10], 'main', -60],
]

const rsvpAccept: Icon = {
  name: 'rsvp-accept',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 258], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: rect(CARD.x, CARD.y, CARD.w, 110, 26), fill: 'main', line: false },
        { d: line([CARD.x, CARD.y + 110], [CARD.x + CARD.w, CARD.y + 110]) },
        { d: star(0, CARD.y + 56, 30, 0.48, 5, 3), fill: 'gold', depth: 0.4 },
        { d: line([CARD.x + 60, -24], [CARD.x + CARD.w - 60, -24]), line: 6, round: true },
        { d: line([CARD.x + 100, 8], [CARD.x + CARD.w - 100, 8]), line: 4, round: true },
        { d: pill(NO[0] - 62, NO[1] - 26, 124, 52), fill: 'grey', depth: 0.4 },
        { d: line([NO[0] - 22, NO[1]], [NO[0] + 22, NO[1]]), line: 5, round: true },
      ],
    },
    // the Yes button: sinks under the tap, a check button grows over it
    {
      id: 'yes',
      parent: 'card',
      a: YES,
      p: YES,
      s: outAndBack<Vec>([100, 100], [86, 86], TAP - 2, 4, TAP + 4, 6),
      shapes: [{ d: pill(YES[0] - 62, YES[1] - 26, 124, 52), fill: 'tint', depth: 0.4 }, { d: line([YES[0] - 22, YES[1]], [YES[0] + 22, YES[1]]), line: 5, round: true }],
    },
    {
      parent: 'yes',
      a: YES,
      p: YES,
      s: popScale(BURST, CLEAR),
      shapes: [{ d: pill(YES[0] - 62, YES[1] - 26, 124, 52), fill: 'ok', depth: 0.45 }, { d: check(YES, 26), line: 6 }],
    },
    ...confetti('root', facePoint(YES[0], YES[1] - 40), BITS, BURST, BURST + 40),
    {
      parent: 'root',
      p: START,
      m: [{ p: POINTER }, { s: outAndBack<Vec>([100, 100], [86, 86], TAP - 4, 4, TAP, 4) }],
      s: popScale(ARRIVE - 4, LEAVE + 12),
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [190, -180], 22, popIn(BURST + 6, CLEAR - 10)),
    glow('root', [-210, -60], 15, popIn(BURST + 12, CLEAR - 6)),
  ],
}

export default rsvpAccept
