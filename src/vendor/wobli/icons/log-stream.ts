// Log Stream
import { ellipse, line, pill, rect } from '../engine.ts'
import { SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A terminal window streams its log: the lines tick up one row at a time. An error line comes up among them, and when it
// reaches the middle the stream stops; a pink band sweeps across behind it and a warning badge pops on the window's edge,
// with a sparkle. After the hold the band and badge go and the stream ticks on, the error scrolling away out of the top.
// The lines repeat every PERIOD rows, so the window shows the same rows at the end as at the start.
const WIN = { x: -190, y: -150, w: 360, h: 290 }
const SCREEN = { x: WIN.x + 18, y: WIN.y + 52, w: WIN.w - 36, h: WIN.h - 70 }
const PITCH = 34
const ROW0 = SCREEN.y + 26 // the top row's centre
const PERIOD = 12 // rows before the pattern repeats; the stream scrolls this many in the loop
const ERROR = 9 // the error line's index in the period
const MIDDLE = 3 // the row the error stops on

// each row's look, by index in the period: how long its message is and its colour
const LOOKS: ReadonlyArray<readonly [number, Shape['fill']]> = [
  [150, 'white'], [110, 'ok'], [180, 'white'], [90, 'gold'], [140, 'white'], [120, 'ok'],
  [170, 'white'], [100, 'white'], [130, 'ok'], [176, 'hot'], [110, 'white'], [150, 'gold'],
]

// the scroll: one row per tick, with a stop while the error sits on the middle row
const FIRST_TICKS = ERROR - MIDDLE // ticks until the error reaches the middle
const TICK = 10
const TICK_LEN = 6
const STOP = 8 + FIRST_TICKS * TICK // the stream stops
const GO = 118 // and starts again
const ticks = [
  ...Array.from({ length: FIRST_TICKS }, (_, i) => 8 + i * TICK),
  ...Array.from({ length: PERIOD - FIRST_TICKS }, (_, i) => GO + i * TICK),
]
const SCROLL: Track<Vec> = [
  [0, [0, 0], 0],
  ...ticks.flatMap((t, i): Array<Key<Vec>> => [[t, [0, -i * PITCH], SOFT], [t + TICK_LEN, [0, -(i + 1) * PITCH], 0]]),
]

const row = (k: number): ReadonlyArray<Shape> => {
  const [w, fill] = LOOKS[k % PERIOD]
  const y = ROW0 + k * PITCH
  return [
    { d: pill(SCREEN.x + 16, y - 7, 40, 14), fill: 'grey', depth: 0.15 },
    { d: pill(SCREEN.x + 70, y - 7, w, 14), fill, depth: 0.15 },
  ]
}

const BAND_Y = ROW0 + MIDDLE * PITCH
const BAND_L: Vec = [SCREEN.x + 6, BAND_Y]
const FLAG = STOP + TICK_LEN + 2 // the band sweeps in
const CLEAR = GO - 6
const BADGE: Vec = [WIN.x + WIN.w - 4, BAND_Y]

const logStream: Icon = {
  name: 'log-stream',
  frames: 180,
  still: 92,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 266], s: [94, 94], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(WIN.x, WIN.y, WIN.w, WIN.h, 26), fill: 'deep', depth: 1 },
        ...([['hot', 0], ['gold', 1], ['ok', 2]] as const).map(([fill, i]): Shape => ({ d: ellipse(WIN.x + 30 + i * 26, WIN.y + 26, 8), fill, line: 4 })),
      ],
    },
    { id: 'screen', parent: 'face', shapes: [{ d: rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, 14), fill: 'ink', depth: 0.1 }] },
    // the band sweeps in from the left behind the error line
    { parent: 'face', clip: 'screen', a: BAND_L, p: BAND_L, s: outAndBack<Vec>([0, 100], [100, 100], FLAG, 12, CLEAR, 8), shapes: [{ d: rect(BAND_L[0], BAND_Y - 16, SCREEN.w - 12, 32, 10), fill: 'tint', depth: 0.05 }] },
    { parent: 'face', clip: 'screen', p: SCROLL, shapes: Array.from({ length: PERIOD + 7 }, (_, k) => row(k)).flat() },
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      s: popScale(FLAG + 4, CLEAR),
      shapes: [
        { d: ellipse(BADGE[0], BADGE[1], 30), fill: 'hot', depth: 0.6 },
        { d: line([BADGE[0], BADGE[1] - 16], [BADGE[0], BADGE[1] + 1]), line: 7, round: true },
        { d: ellipse(BADGE[0], BADGE[1] + 13, 4.5), fill: 'ink', line: 0 },
      ],
    },
    glow('root', [-220, -200], 18, popIn(FLAG + 10, CLEAR - 8)),
    glow('root', [-206, 168], 14, popIn(FLAG + 16, CLEAR - 2)),
  ],
}

export default logStream
