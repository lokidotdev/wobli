// Water Saver
import { ellipse, pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Vec } from '../engine.ts'

// A tap drips fast into the basin under it, and the usage meter beside it stands high. The handle turns, the drips slow
// to one now and then, and the meter's level sinks to the low mark with a check. After the hold the handle turns back,
// the drips quicken and the level rises again, ready to save once more.
const NOZZLE: Vec = [-70, -40] // where drops leave the tap
const FALL_TO = 100 // how far a drop falls before the basin takes it
const HANDLE: Vec = [-148, -122]
const TUBE = { x: 96, y: -104, w: 52, h: 196 }

const TURN = 40 // the handle turns, the drips slow
const DIP = TURN + 8 // the level sinks
const DIP_LEN = 26
const OPEN = 136 // the handle turns back
const FAST = [6, 16, 26, 36, 146, 156, 166] // drips while the tap runs, every ten frames across the seam
const SLOW = [74, 116] // drips once it is saved
const FALL = 12

const drop = (t: number): Layer => ({
  parent: 'face',
  a: NOZZLE,
  p: NOZZLE,
  s: [[t, [0, 0], SOFT], [t + 3, [100, 100]]],
  m: { p: [[t + 3, [0, 0], IN], [t + FALL, [0, FALL_TO]]] },
  ip: t,
  op: t + FALL + 1,
  shapes: [{ d: 'M-70 -40C-60 -26 -56 -18 -56 -12A14 14 0 0 1 -84 -12C-84 -18 -80 -26 -70 -40Z', fill: 'main', depth: 0.3 }],
})

const waterSaver: Icon = {
  name: 'water-saver',
  frames: 180,
  still: DIP + DIP_LEN + 20,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 262], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the basin and the tap
    {
      parent: 'face',
      shapes: [
        { d: 'M-170 70L30 70C30 120 -10 140 -70 140C-130 140 -170 120 -170 70Z', fill: 'white', depth: 1 },
        { d: pill(-180, 58, 220, 24), fill: 'white', depth: 0.6 },
        { d: rect(-166, -112, 36, 176, 14), fill: 'grey', depth: 0.8 },
        { d: rect(-166, -96, 116, 36, 18), fill: 'grey', depth: 0.8 },
        { d: rect(-88, -70, 36, 26, 8), fill: 'grey', depth: 0.8 },
      ],
    },
    ...[...FAST, ...SLOW].map(drop),
    // the handle: a cross on its stem, quarter-turning shut and back
    {
      parent: 'face',
      a: HANDLE,
      p: HANDLE,
      r: outAndBack(0, 90, TURN - 8, 8, OPEN, 8),
      shapes: [
        { d: pill(HANDLE[0] - 44, HANDLE[1] - 11, 88, 22), fill: 'hot', depth: 0.6 },
        { d: ellipse(HANDLE[0], HANDLE[1], 14), fill: 'white', depth: 0.7 },
      ],
    },
    // the meter: the level sinks to the low mark when the tap is saved
    {
      id: 'meter',
      parent: 'face',
      shapes: [
        { d: rect(TUBE.x - 34, TUBE.y - 36, TUBE.w + 68, TUBE.h + 64, 28), fill: 'white', depth: 1 },
        { d: rect(TUBE.x, TUBE.y, TUBE.w, TUBE.h, TUBE.w / 2), fill: 'tint', depth: 0.2 },
      ],
    },
    {
      parent: 'meter',
      a: [TUBE.x, TUBE.y + TUBE.h],
      p: [TUBE.x, TUBE.y + TUBE.h],
      s: outAndBack<Vec>([100, 100], [100, 34], DIP, DIP_LEN, OPEN + 4, DIP_LEN),
      shapes: [{ d: rect(TUBE.x, TUBE.y + 24, TUBE.w, TUBE.h - 24, TUBE.w / 2), fill: 'main', depth: 0.3 }],
    },
    { parent: 'meter', shapes: [{ d: pill(TUBE.x - 16, TUBE.y + TUBE.h - 78, TUBE.w + 32, 8), fill: 'ok', line: 3 }] },
    { parent: 'meter', a: [TUBE.x + TUBE.w + 30, TUBE.y - 30], p: [TUBE.x + TUBE.w + 30, TUBE.y - 30], s: popScale(DIP + DIP_LEN, OPEN - 4), shapes: checkBadge([TUBE.x + TUBE.w + 30, TUBE.y - 30], 28, 0.5) },
    glow('root', [196, -190], 22, popIn(DIP + DIP_LEN + 4, OPEN - 10)),
    glow('root', [-214, 20], 15, popIn(DIP + DIP_LEN + 10, OPEN - 6)),
  ],
}

export default waterSaver
