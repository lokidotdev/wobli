// Uptime Monitor
import { ellipse, line, pill, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A status card: a heartbeat line runs across it, blip after blip. As it reaches the end the uptime badge pops on and its
// halo swells and breathes; the day bars beneath fill in one by one, all green but one. After a hold the bars and the badge
// shrink away and the line draws back.
const CARD = { x: -176, y: -150, w: 352, h: 300 }
const BASE = 6 // the heartbeat's resting level
const BEAT = (x: number): ReadonlyArray<Vec> => [[x, BASE], [x + 10, BASE - 12], [x + 18, BASE + 30], [x + 28, BASE - 52], [x + 38, BASE + 14], [x + 46, BASE]]
const TRACE: ReadonlyArray<Vec> = [[CARD.x + 24, BASE], ...BEAT(-130), ...BEAT(-30), ...BEAT(70), [CARD.x + CARD.w - 24, BASE]]
const DRAW = 6
const DRAWN = DRAW + 44
const UNDRAW = 140
const TRIM: Track<number> = [[DRAW, 0, EASY], [DRAWN, 1, 0], [UNDRAW, 1, IN], [UNDRAW + 20, 0]]
const BADGE = { x: -94, y: CARD.y + 18, w: 188, h: 56 }
const BADGE_MID: Vec = [0, BADGE.y + BADGE.h / 2]
const ON = DRAWN + 2 // the badge pops on
const CLEAR = 124
const DAYS = 10
const DAY_W = 22
const DAY_GAP = 8
const DAYS_X = -((DAYS * DAY_W + (DAYS - 1) * DAY_GAP) / 2)
const DAYS_Y = 76
const DOWN = 6 // the one day that was not green
const DIGIT = { w: 15, h: 26 }

// 99.9%: three digits, a point and a small percent sign
const READING: ReadonlyArray<Shape> = (() => {
  const x = BADGE_MID[0] - 66
  const y = BADGE_MID[1] - DIGIT.h / 2
  return [
    { d: numeral(9, x, y, DIGIT.w, DIGIT.h), line: 5, round: true },
    { d: numeral(9, x + 24, y, DIGIT.w, DIGIT.h), line: 5, round: true },
    { d: ellipse(x + 48, y + DIGIT.h - 2, 3.5), fill: 'ink', line: false },
    { d: numeral(9, x + 58, y, DIGIT.w, DIGIT.h), line: 5, round: true },
    { d: line([x + 98, y + 2], [x + 86, y + DIGIT.h - 2]), line: 4, round: true },
    { d: ellipse(x + 87, y + 6, 4), fill: 'ink', line: false },
    { d: ellipse(x + 97, y + DIGIT.h - 6, 4), fill: 'ink', line: false },
  ]
})()

const day = (i: number): Layer => {
  const x = DAYS_X + i * (DAY_W + DAY_GAP)
  const c: Vec = [x + DAY_W / 2, DAYS_Y + 26]
  return { parent: 'face', a: c, p: c, s: popScale(ON + 6 + i * 3, CLEAR + i * 2), shapes: [{ d: rect(x, DAYS_Y, DAY_W, 52, 7), fill: i === DOWN ? 'gold' : 'ok', depth: 0.4 }] }
}

const uptimeMonitor: Icon = {
  name: 'uptime-monitor',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'white', depth: 1 },
        { d: rect(CARD.x + 14, BASE - 62, CARD.w - 28, 116, 18), fill: 'tint', depth: 0.2 },
        ...Array.from({ length: DAYS }, (_, i): Shape => ({ d: rect(DAYS_X + i * (DAY_W + DAY_GAP), DAYS_Y, DAY_W, 52, 7), fill: 'grey', line: 4 })),
      ],
    },
    { parent: 'face', shapes: [{ d: line(...TRACE), line: 7, round: true, trim: TRIM }] },
    ...Array.from({ length: DAYS }, (_, i) => day(i)),
    // the badge: pops on, its halo breathing behind it
    {
      parent: 'face',
      a: BADGE_MID,
      p: BADGE_MID,
      s: popScale(ON + 2, CLEAR - 4),
      m: { s: [[0, [100, 100], EASY], [30, [112, 112], EASY], [60, [100, 100]]], loop: 60 },
      shapes: [{ d: pill(BADGE.x - 12, BADGE.y - 12, BADGE.w + 24, BADGE.h + 24), fill: 'gold', depth: 0.2 }],
    },
    { parent: 'face', a: BADGE_MID, p: BADGE_MID, s: popScale(ON, CLEAR), shapes: [{ d: pill(BADGE.x, BADGE.y, BADGE.w, BADGE.h), fill: 'ok', depth: 0.5 }, ...READING] },
    glow('root', [-190, -170], 20, popIn(ON + 6, CLEAR - 16)),
    glow('root', [196, 120], 14, popIn(ON + 12, CLEAR - 10)),
  ],
}

export default uptimeMonitor
