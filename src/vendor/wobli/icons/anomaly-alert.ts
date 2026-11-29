// Anomaly Alert
import { ellipse, line, rect } from '../engine.ts'
import { EASY, IN, OUT, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, buzz, glow, mapPin, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A metric line draws in calmly across the chart. Then one point shoots up into a spike, the chart shudders, and an alert pin
// pops onto the peak with a ripple. After a hold the pin shrinks away, the spike settles back into line, and the line undraws.
const XS = [-150, -112, -76, -40, -4, 32, 68, 104, 140]
const CALM = [30, 14, 24, 8, 20, 10, 22, 12, 18]
const PEAK_AT = 6
const PEAK_Y = -84
const path = (spike: boolean) => line(...XS.map((x, i): Vec => [x, spike && i === PEAK_AT ? PEAK_Y : CALM[i]]))
const PEAK: Vec = [XS[PEAK_AT], PEAK_Y]
const DRAW = 6
const DRAWN = DRAW + 36
const SPIKE = DRAWN + 6 // the point shoots up
const SPIKE_LEN = 8
const PIN = SPIKE + SPIKE_LEN // the pin lands on the peak
const CLEAR = 128 // the pin leaves
const SETTLE = CLEAR + 14 // the spike settles
const UNDRAW = SETTLE + 12
const TRIM: Track<number> = [[DRAW, 0, EASY], [DRAWN, 1, 0], [UNDRAW, 1, IN], [UNDRAW + 18, 0]]
const PIN_K = 0.44 // the pin's scale: tip on the peak

const anomalyAlert: Icon = {
  name: 'anomaly-alert',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 278], shapes: [] },
    { id: 'chart', parent: 'root', m: buzz(SPIKE + 4, 3, 4), shapes: [] },
    {
      id: 'board',
      parent: 'chart',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -116, 352, 220, 24), fill: 'white', depth: 1 },
        { d: line([-156, -96], [-156, 82], [156, 82]) },
        ...[-50, 14].map((y): Shape => ({ d: line([-146, y], [-136, y]), line: 4 })),
      ],
    },
    {
      parent: 'board',
      shapes: [
        {
          d: [[SPIKE, path(false), OUT], [SPIKE + SPIKE_LEN, path(true), 0], [SETTLE, path(true), SNAP], [SETTLE + 12, path(false)]],
          line: 9,
          round: true,
          trim: TRIM,
        },
      ],
    },
    // the alert pin: its tip on the peak, a white face with a mark
    {
      parent: 'board',
      a: PEAK,
      p: PEAK,
      s: popScale(PIN, CLEAR),
      shapes: [
        { d: mapPin(PEAK[0], PEAK[1] - 6, PIN_K), fill: 'hot', depth: 0.6 },
        { d: ellipse(PEAK[0], PEAK[1] - 6 - 160 * PIN_K, 54 * PIN_K), fill: 'white', depth: 0.2 },
        { d: line([PEAK[0], PEAK[1] - 6 - 160 * PIN_K - 30 * PIN_K], [PEAK[0], PEAK[1] - 6 - 160 * PIN_K + 8 * PIN_K]), line: 6, round: true },
        { d: ellipse(PEAK[0], PEAK[1] - 6 - 160 * PIN_K + 28 * PIN_K, 4), fill: 'ink', line: false },
      ],
    },
    wave('board', PEAK, 26, PIN),
    glow('root', [-160, -140], 20, popIn(PIN + 6, CLEAR - 16)),
    glow('root', [-110, 140], 14, popIn(PIN + 12, CLEAR - 10)),
  ],
}

export default anomalyAlert
