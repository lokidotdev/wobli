// Auto Scaling
import { line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale, serverBox } from '../parts.ts'
import type { Icon, Layer, Track, Vec } from '../engine.ts'

// One server stands under a load meter. Traffic climbs and the meter fills nearly to the top; on the peak two more servers
// slide out from behind the first, one each side, and the load falls back to half as the work spreads, a sparkle landing.
// After the hold the traffic eases off, the two servers slide back in behind the first and the meter settles where it began.
const SPREAD = 136 // how far the new servers slide out
const SERVER = { w: 112, h: 46, gap: 54 } // each server is two units stacked
const UNITS = [12, 12 + SERVER.gap]

const METER = { x: -128, y: -140, w: 256, h: 30 }
const LEVELS = { idle: 0.2, peak: 0.9, shared: 0.42 }
const level = (k: number) => rect(METER.x, METER.y, Math.max(METER.w * k, METER.h), METER.h, METER.h / 2)

const CLIMB = 10 // traffic climbs
const PEAK = CLIMB + 30 // the new servers slide out
const SLIDE = 20
const SHARE = PEAK + 8 // the load falls as the work spreads
const SETTLED = SHARE + 16
const EASE = 116 // traffic eases off
const RETIRE = EASE + 10 // the extra servers slide back in
const IDLE = RETIRE + SLIDE // and the meter is back where it began

const LOAD: Track<string> = [
  [CLIMB, level(LEVELS.idle), SOFT],
  [PEAK, level(LEVELS.peak), 0],
  [SHARE, level(LEVELS.peak), SOFT],
  [SETTLED, level(LEVELS.shared), 0],
  [EASE, level(LEVELS.shared), IN],
  [IDLE, level(LEVELS.idle)],
]

// serverBox is drawn about 0 0; a layer moves it into place so the shared part keeps its numbers
const unit = (parent: string, y: number): Layer => ({ parent, p: [0, y], shapes: serverBox(SERVER.w, SERVER.h) })

const extra = (side: -1 | 1): ReadonlyArray<Layer> => {
  const id = side < 0 ? 'left' : 'right'
  return [
    { id, parent: 'face', p: outAndBack<Vec>([0, 40], [side * SPREAD, 40], PEAK, SLIDE, RETIRE, SLIDE), s: popScale(PEAK - 2, RETIRE + SLIDE - 8), a: [0, 40], shapes: [] },
    ...UNITS.map((y) => unit(id, y)),
  ]
}

const autoScaling: Icon = {
  name: 'auto-scaling',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 268], s: [88, 88], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-206, 104, 412, 26, 12), fill: 'grey', depth: 0.6 },
        { d: rect(METER.x - 18, METER.y - 18, METER.w + 36, METER.h + 36, 20), fill: 'white', depth: 0.8 },
        { d: rect(METER.x, METER.y, METER.w, METER.h, METER.h / 2), fill: 'paper', depth: 0.2 },
      ],
    },
    { parent: 'face', shapes: [{ d: LOAD, fill: 'main', depth: 0.3 }] },
    // the extra servers slide out from behind the first
    ...extra(-1),
    ...extra(1),
    { id: 'first', parent: 'face', shapes: [] },
    ...UNITS.map((y) => unit('first', y)),
    { parent: 'face', shapes: [{ d: line([0, METER.y + METER.h + 18], [0, -10]), line: 5 }] },
    glow('root', [-220, -200], 20, popIn(SETTLED, EASE - 8)),
    glow('root', [220, -40], 14, popIn(SETTLED + 6, EASE - 2)),
  ],
}

export default autoScaling
