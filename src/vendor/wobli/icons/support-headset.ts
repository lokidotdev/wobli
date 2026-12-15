// Support Headset
import { ellipse, line, pill, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, numeral, popIn, wave } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A support headset with its mic boom out, and a call timer beside it. The call goes live: the timer's dot lights and the
// seconds tick over, and each time the agent speaks a wave rings out from the mic and the headset nods with it; a sparkle lands
// on the last. After the hold the dot goes out and the timer rolls back to the start of the next call.
const LIVE = 8 // the call connects
const TICK_EVERY = 18 // a second ticks over
const SECONDS = [1, 2, 3, 4, 5]
const TICKS = SECONDS.map((_, i) => LIVE + 4 + i * TICK_EVERY)
const SPEAK = [16, 40, 64] // the agent speaks: a wave from the mic, a nod
const END = 140 // the call ends: the dot goes, the timer rolls back
const MIC: Vec = [-34, 156] // the mic's tip on the face

const BAND = 'M-124 20A124 124 0 0 1 124 20L102 20A102 102 0 0 0 -102 20Z'
const cup = (s: -1 | 1): ReadonlyArray<Shape> => {
  const x = s * 113
  return [
    { d: rect(x - 12, 6, 24, 30, 6), fill: 'grey', depth: 0.6 },
    { d: rect(x - 38, 30, 76, 112, 32), fill: 'main', depth: 1 },
    { d: rect(x - 22, 48, 44, 76, 18), fill: 'tint', depth: 0.3 },
  ]
}
const headset = (): ReadonlyArray<Shape> => [
  { d: BAND, fill: 'deep', depth: 1 },
  ...cup(1),
  { d: `M-120 120Q-112 170 ${MIC[0] - 18} ${MIC[1]}`, line: 10, round: true },
  ...cup(-1),
  { d: pill(MIC[0] - 22, MIC[1] - 15, 44, 30), fill: 'deep', depth: 0.6 },
]

// the timer: a live dot, then 0:0s with the last digit ticking
const TIMER = { x: 4, y: 176, w: 170, h: 60 }
const DIGIT = { w: 18, h: 30, y: TIMER.y + 15 }
const DOT: Vec = [TIMER.x + 30, TIMER.y + TIMER.h / 2]
const secondsAt = (n: number) => numeral(n, TIMER.x + 136, DIGIT.y, DIGIT.w, DIGIT.h)
const SECONDS_D: Track<string> = [
  [TICKS[0], secondsAt(0), SNAP],
  ...TICKS.flatMap((t, i): ReadonlyArray<Key<string>> => [[t + 6, secondsAt(SECONDS[i]), 0], ...(i < TICKS.length - 1 ? [[TICKS[i + 1], secondsAt(SECONDS[i]), SNAP] as const] : [])]),
  [END, secondsAt(SECONDS[SECONDS.length - 1]), SNAP],
  [END + 10, secondsAt(0)],
]
const timer = (): ReadonlyArray<Shape> => [
  { d: pill(TIMER.x, TIMER.y, TIMER.w, TIMER.h), fill: 'white', depth: 0.8 },
  { d: ellipse(DOT[0], DOT[1], 11), fill: 'grey', depth: 0.3 },
  { d: numeral(0, TIMER.x + 60, DIGIT.y, DIGIT.w, DIGIT.h), line: 6 },
  { d: ellipse(TIMER.x + 92, DIGIT.y + 9, 3), fill: 'ink', line: false },
  { d: ellipse(TIMER.x + 92, DIGIT.y + 22, 3), fill: 'ink', line: false },
  { d: numeral(0, TIMER.x + 106, DIGIT.y, DIGIT.w, DIGIT.h), line: 6 },
  { d: SECONDS_D, line: 6 },
]

const live: Layer = { parent: 'face', a: DOT, p: DOT, m: popIn(LIVE, END), shapes: [{ d: ellipse(DOT[0], DOT[1], 11), fill: 'ok', depth: 0.3 }] }

const supportHeadset: Icon = {
  name: 'support-headset',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [236, 210], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { id: 'set', parent: 'face', a: [0, 0], m: SPEAK.map((t) => hit(t + 2, [0, 5], 0.5)), shapes: headset() },
    ...SPEAK.map((t) => wave('set', MIC, 46, t)),
    { parent: 'face', shapes: timer() },
    live,
    glow('root', [180, -160], 22, popIn(SPEAK[2] + 4, END - 8)),
    glow('root', [-200, -40], 15, popIn(SPEAK[2] + 10, END - 2)),
  ],
}

export default supportHeadset
