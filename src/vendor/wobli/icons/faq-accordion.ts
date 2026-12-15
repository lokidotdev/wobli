// FAQ Accordion
import { line, poly, rect } from '../engine.ts'
import { CURSOR, EXT, FACE, LINE, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// An FAQ card with three closed questions. The pointer glides in and taps the middle one, which sinks under it; its chevron
// turns, the answer unfolds down out of it and the question below slides down to make room, with a sparkle. The pointer leaves.
// After the hold the answer folds back up into its question, the row below slides home and the chevron turns back.
const ROW = { x: -130, w: 260, h: 52 }
const ROWS = [-136, -70, -4] // each question row's top
const OPEN_ROW = 1
const ANSWER_H = 96
const GLIDE = 8 // the pointer sets off
const TAP = 30 // the row goes down
const RELEASE = 36 // and comes up: the answer opens
const OPEN_LEN = 20
const OPENED = RELEASE + OPEN_LEN
const LEAVE = OPENED + 4 // the pointer heads home
const CLOSE = 136 // the answer folds back up
const PUSH: Vec = [-1.3, 5.9] // 6px of the extrusion: the row sinks along its own side
const ANSWER_TOP = ROWS[OPEN_ROW] + ROW.h + 6
const TIP_ON: Vec = [ROW.x + ROW.w - 70, ROWS[OPEN_ROW] + 30]
const TIP = facePoint(...TIP_ON) // the pointer's tip on the row, in the root's space
const FROM: Vec = [140, 90] // where the pointer comes from

const chevron = (cx: number, cy: number): string => poly([[cx - 12, cy - 6], [cx, cy + 6], [cx + 12, cy - 6]], 2)
const row = (i: number): ReadonlyArray<Shape> => {
  const y = ROWS[i]
  return [
    { d: rect(ROW.x, y, ROW.w, ROW.h, 14), fill: i === OPEN_ROW ? 'tint' : 'paper', depth: 0.4 },
    { d: line([ROW.x + 20, y + 26], [ROW.x + (i === 2 ? 150 : 180), y + 26]), line: 5 },
  ]
}
const chevronLayer = (i: number, r: Track<number> | number = 0): Layer => {
  const c: Vec = [ROW.x + ROW.w - 28, ROWS[i] + 26]
  return { parent: i === OPEN_ROW ? 'question' : i === 2 ? 'below' : 'card', a: c, p: c, r, shapes: [{ d: chevron(c[0], c[1]), fill: 'deep', depth: 0.3 }] }
}

const answer = (): ReadonlyArray<Shape> => [
  { d: rect(ROW.x + 12, ANSWER_TOP, ROW.w - 24, ANSWER_H - 12, 12), fill: 'white', depth: 0.3 },
  { d: line([ROW.x + 32, ANSWER_TOP + 24], [ROW.x + 210, ANSWER_TOP + 24]), line: 4 },
  { d: line([ROW.x + 32, ANSWER_TOP + 44], [ROW.x + 190, ANSWER_TOP + 44]), line: 4 },
  { d: line([ROW.x + 32, ANSWER_TOP + 64], [ROW.x + 130, ANSWER_TOP + 64]), line: 4 },
]

const faqAccordion: Icon = {
  name: 'faq-accordion',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], s: [100, 100], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [{ d: rect(-156, -176, 312, 330, 28), fill: 'white', depth: 1 }, ...row(0)],
    },
    chevronLayer(0),
    // the answer unfolds from the top, down out of its question
    {
      parent: 'card',
      a: [0, ANSWER_TOP],
      p: [0, ANSWER_TOP],
      s: outAndBack<Vec>([100, 0], [100, 100], RELEASE, OPEN_LEN, CLOSE, OPEN_LEN),
      ip: RELEASE,
      op: CLOSE + OPEN_LEN,
      shapes: answer(),
    },
    {
      id: 'question',
      parent: 'card',
      m: { p: outAndBack<Vec>([0, 0], PUSH, TAP, 4, RELEASE, 6), x: outAndBack(0, -6, TAP, 4, RELEASE, 6) },
      shapes: row(OPEN_ROW),
    },
    chevronLayer(OPEN_ROW, outAndBack(0, 180, RELEASE, OPEN_LEN, CLOSE, OPEN_LEN)),
    { id: 'below', parent: 'card', p: outAndBack<Vec>([0, 0], [0, ANSWER_H], RELEASE, OPEN_LEN, CLOSE, OPEN_LEN), shapes: row(2) },
    chevronLayer(2),
    {
      parent: 'root',
      p: TIP,
      m: [{ p: outAndBack<Vec>(FROM, [0, 0], GLIDE, TAP - 4 - GLIDE, LEAVE, 22) }, { p: outAndBack<Vec>([0, 0], PUSH, TAP, 4, RELEASE, 6) }, { s: popScale(GLIDE - 4, LEAVE - 8) }],
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [170, -190], 22, popIn(OPENED, CLOSE - 8)),
    glow('root', [-200, -60], 15, popIn(OPENED + 6, CLOSE - 2)),
  ],
}

export default faqAccordion
