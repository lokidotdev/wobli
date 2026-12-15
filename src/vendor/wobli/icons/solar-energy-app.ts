// Solar Energy App
import { ellipse, line, poly, rect, star } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, facePoint, glow, numeral, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// The sun rises over a solar panel on its stand. Three times its light sweeps across the panel and a spark of energy runs
// down the cable to the phone beside it, where the app's kWh count steps up and another bar rises in the chart. After the
// hold the bars and the count settle back to zero and the sun sets behind the panel.
const SUN: Vec = [-125, -150]
const PANEL = { x: -200, y: -40, w: 150, h: 100 }
const PHONE: Vec = [90, 0]
const PHONE_K = 72
const WIRE: ReadonlyArray<Vec> = [[PANEL.x + PANEL.w, PANEL.y + 80], [PHONE[0] - 60, PANEL.y + 80]]

const RISE = 4 // the sun comes up
const PULSES = [20, 48, 76] // light sweeps the panel
const SWEEP = 10
const RUN = 14 // the spark runs down the cable
const TICKS = PULSES.map((t) => t + SWEEP + RUN) // the count steps, a bar rises
const SETTLE = 134 // everything goes back
const SET = 142 // the sun sets

// the count: 0 kWh, then 3, 6, 9
const DIGIT = { x: -24, y: -62, w: 48, h: 72 }
const COUNT: Track<string> = [
  [0, numeral(0, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h)],
  ...TICKS.flatMap((t, i): ReadonlyArray<Key<string>> => [[t - 2, numeral(i * 3, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), SOFT], [t + 4, numeral(i * 3 + 3, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), 0]]),
  [SETTLE, numeral(9, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h), IN],
  [SETTLE + 10, numeral(0, DIGIT.x, DIGIT.y, DIGIT.w, DIGIT.h)],
]

// the chart's bars, rising one per tick from the screen's floor
const BAR_FLOOR = 112
const bar = (i: number): Layer => {
  const [x, h] = [-40 + i * 40, 30 + i * 22]
  return {
    parent: 'phone',
    a: [x, BAR_FLOOR],
    p: [x, BAR_FLOOR],
    s: outAndBack<Vec>([100, 0], [100, 100], TICKS[i], 8, SETTLE + (2 - i) * 3, 8),
    ip: TICKS[i],
    op: SETTLE + (2 - i) * 3 + 9,
    shapes: [{ d: rect(x - 15, BAR_FLOOR - h, 30, h, 6), fill: i === 2 ? 'gold' : 'main', depth: 0.3 }],
  }
}

// the spark: runs from the panel to the phone on each pulse, popping up at the start and away at the end
const RUN_BY: Vec = [WIRE[1][0] - WIRE[0][0], 0]
const SPARK_P: Track<Vec> = PULSES.flatMap((t): ReadonlyArray<Key<Vec>> => [[t + SWEEP, [0, 0], SOFT], [t + SWEEP + RUN, RUN_BY, 0], [t + SWEEP + RUN + 1, [0, 0], 0]])
const SPARK_S: Track<Vec> = PULSES.flatMap((t): ReadonlyArray<Key<Vec>> => [[t + SWEEP - 3, [0, 0], SOFT], [t + SWEEP, [100, 100], 0], [t + SWEEP + RUN - 2, [100, 100], IN], [t + SWEEP + RUN, [0, 0], 0]])

// the sheen sweeping across the panel
const SHEEN_P: Track<Vec> = PULSES.flatMap((t): ReadonlyArray<Key<Vec>> => [[t, [0, 0], SOFT], [t + SWEEP, [PANEL.w + 80, 0], 0], [t + SWEEP + 1, [0, 0], 0]])

const CELLS: ReadonlyArray<Shape> = [
  ...[1, 2].map((i): Shape => ({ d: line([PANEL.x + (PANEL.w * i) / 3, PANEL.y], [PANEL.x + (PANEL.w * i) / 3, PANEL.y + PANEL.h]), line: 4 })),
  { d: line([PANEL.x, PANEL.y + PANEL.h / 2], [PANEL.x + PANEL.w, PANEL.y + PANEL.h / 2]), line: 4 },
]

const solarEnergyApp: Icon = {
  name: 'solar-energy-app',
  frames: 180,
  still: TICKS[2] + 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 266], s: [98, 98], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the sun: rises at the start, turns slowly, bumps on each pulse, sets at the end
    {
      parent: 'face',
      a: SUN,
      p: SUN,
      s: popScale(RISE, SET),
      m: PULSES.map((t) => ({ s: outAndBack<Vec>([100, 100], [112, 112], t - 4, 4, t, 6) })),
      r: [[0, 0], [180, 40]],
      shapes: [{ d: star(SUN[0], SUN[1], 52, 0.72, 10, 4), fill: 'gold', depth: 0.4 }, { d: ellipse(SUN[0], SUN[1], 32), fill: 'gold', depth: 0.5 }],
    },
    // the cable and the panel on its stand
    {
      parent: 'face',
      shapes: [
        { d: line(...WIRE), line: 6, round: true },
        ...[PANEL.x + 50, PANEL.x + PANEL.w - 50].map((x): Shape => ({ d: rect(x - 8, PANEL.y + PANEL.h - 10, 16, 70, 4), fill: 'grey', depth: 0.6 })),
        { d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14), fill: 'main', depth: 0.6 },
        ...CELLS,
      ],
    },
    { id: 'panelClip', parent: 'face', shapes: [{ d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14), line: false }] },
    {
      parent: 'face',
      clip: 'panelClip',
      m: { p: SHEEN_P },
      shapes: [{ d: poly([[PANEL.x - 70, PANEL.y + PANEL.h], [PANEL.x - 40, PANEL.y], [PANEL.x - 10, PANEL.y], [PANEL.x - 40, PANEL.y + PANEL.h]], 0), fill: 'white', line: false }],
    },
    { parent: 'face', m: { p: SPARK_P, s: SPARK_S }, a: WIRE[0], p: WIRE[0], shapes: [{ d: ellipse(WIRE[0][0], WIRE[0][1], 14), fill: 'gold', depth: 0.4 }] },
    // the phone: bolt, count, chart
    {
      id: 'phone',
      parent: 'root',
      tilt: FACE,
      p: facePoint(...PHONE),
      s: [PHONE_K, PHONE_K],
      shapes: [
        ...phoneBody(32, 'deep'),
        { d: PHONE_SCREEN(22), fill: 'white' },
        { d: poly([[6, -124], [-22, -84], [0, -84], [-8, -60], [22, -98], [0, -98]], 3), fill: 'gold', line: 4 },
        { d: COUNT, line: 9 },
        { d: line([-56, BAR_FLOOR], [56, BAR_FLOOR]), line: 4 },
      ],
    },
    ...[0, 1, 2].map(bar),
    glow('root', [190, -180], 22, popIn(TICKS[2] + 2, SETTLE - 10)),
    glow('root', [-210, 0], 15, popIn(TICKS[2] + 8, SETTLE - 6)),
  ],
}

export default solarEnergyApp
