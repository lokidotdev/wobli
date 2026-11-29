// Forecast Line
import { ellipse, line, poly, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A chart: the actuals draw in as a solid line up to today, where a marker pops and a dotted divider drops. From there the
// forecast runs on as a dashed line, dash after dash, inside a soft cone of likely values that opens out ahead of it. After a
// hold the forecast and its cone fold back to today, the marker goes, and the actuals undraw.
const ACTUAL: ReadonlyArray<Vec> = [[-150, 34], [-112, 10], [-76, 22], [-40, -12], [-4, -4]]
const TODAY = ACTUAL[ACTUAL.length - 1]
const AHEAD: Vec = [130, -70] // where the forecast ends
const DASHES = 5
const DRAW = 6
const DRAWN = DRAW + 34 // the actuals reach today
const DASH = DRAWN + 10 // the first dash
const DASH_STEP = 6
const UNDO = 130 // the forecast folds back
const UNDRAW = UNDO + 22
const ACTUALS: Track<number> = [[DRAW, 0, EASY], [DRAWN, 1, 0], [UNDRAW, 1, IN], [UNDRAW + 20, 0]]

// one dash of the forecast: a stub of the line from today to AHEAD, between fractions a and b
const along = (f: number): Vec => [TODAY[0] + (AHEAD[0] - TODAY[0]) * f, TODAY[1] + (AHEAD[1] - TODAY[1]) * f]
const dash = (k: number): Layer => {
  const [a, b] = [k / DASHES, k / DASHES + 0.6 / DASHES]
  const t = DASH + k * DASH_STEP
  const back = UNDO + (DASHES - 1 - k) * 3
  return { parent: 'board', shapes: [{ d: line(along(a), along(b)), line: 8, round: true, trim: outAndBack(0, 1, t, 8, back, 8) }] }
}

// the cone of likely values, a wedge opening from today
const CONE: ReadonlyArray<Vec> = [TODAY, [AHEAD[0], AHEAD[1] - 44], [AHEAD[0], AHEAD[1] + 70]]

const forecastLine: Icon = {
  name: 'forecast-line',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [248, 262], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-176, -116, 352, 220, 24), fill: 'white', depth: 1 },
        { d: line([-156, -96], [-156, 82], [156, 82]) },
        ...[-50, 14].map((y): Shape => ({ d: line([-146, y], [-136, y]), line: 4 })),
      ],
    },
    // the cone: opens out from today on the first dash, folds back with the forecast
    { parent: 'board', a: TODAY, p: TODAY, s: outAndBack<Vec>([0, 0], [100, 100], DASH - 2, 28, UNDO, 22), shapes: [{ d: poly(CONE, [4, 10, 10]), fill: 'tint', depth: 0.15 }] },
    // the divider at today, dropping from the marker to the axis
    ...[0, 1, 2, 3].map((k): Layer => ({
      parent: 'board',
      shapes: [{ d: line([TODAY[0], TODAY[1] + 16 + k * 16], [TODAY[0], TODAY[1] + 24 + k * 16]), line: 4, round: true, trim: outAndBack(0, 1, DRAWN + 2 + k * 3, 5, UNDO + 10 - k * 2, 5) }],
    })),
    ...Array.from({ length: DASHES }, (_, k) => dash(k)),
    { parent: 'board', shapes: [{ d: line(...ACTUAL), line: 9, round: true, trim: ACTUALS }] },
    // today's marker
    { parent: 'board', a: TODAY, p: TODAY, s: popScale(DRAWN - 2, UNDO + 14), shapes: [{ d: ellipse(TODAY[0], TODAY[1], 13), fill: 'gold', depth: 0.5 }] },
    { parent: 'board', a: AHEAD, p: AHEAD, m: { s: outAndBack<Vec>([0, 0], [100, 100], DASH + DASHES * DASH_STEP, 10, UNDO - 6, 10) }, shapes: [{ d: ellipse(AHEAD[0], AHEAD[1], 9), fill: 'main', depth: 0.4 }] },
    glow('root', [150, -150], 20, popIn(DASH + DASHES * DASH_STEP + 4, UNDO - 14)),
    glow('root', [-170, -110], 14, popIn(DASH + DASHES * DASH_STEP + 10, UNDO - 8)),
  ],
}

export default forecastLine
