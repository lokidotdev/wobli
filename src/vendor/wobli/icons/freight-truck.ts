// Freight Truck
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A flatbed truck waits in front of a depot wall. A container drops onto its bed and the truck takes the weight; it pulls
// away and drives out of the frame to the right with its load, wheels turning. A moment later it comes back in from the
// left, empty, and eases to a stop where it started, ready for the next load.
const PANEL = { x: -210, y: -170, w: 420, h: 290 }
const GROUND = 82
const WHEELS = [-132, -56, 104]
const WHEEL_R = 24
const AWAY = 470 // how far the truck drives to be out of the frame

const DROP = 6 // the container pops in above the bed
const FALL = DROP + 8
const LOADED = FALL + 14 // it lands on the bed
const LEAVE = LOADED + 18 // the truck pulls away
const LEAVE_LEN = 30
const GONE = LEAVE + LEAVE_LEN // out of the frame: it comes round to the left
const RETURN = GONE + 18 // and drives back in, empty
const RETURN_LEN = 34
const STOPPED = RETURN + RETURN_LEN

// out to the right on IN, round to the left while hidden, back in on SOFT
const DRIVE: Track<Vec> = [[LEAVE, [0, 0], IN], [GONE, [AWAY, 0], 0], [GONE + 1, [-AWAY, 0], 0], [RETURN, [-AWAY, 0], SOFT], [STOPPED, [0, 0]]]
// the wheels turn with the distance driven
const ROLL: Track<number> = [[LEAVE, 0, IN], [GONE, 360, 0], [GONE + 1, -360, 0], [RETURN, -360, SOFT], [STOPPED, 0]]

const wheel = (x: number): Layer => ({
  parent: 'truck',
  a: [x, GROUND - WHEEL_R],
  p: [x, GROUND - WHEEL_R],
  r: ROLL,
  shapes: [
    { d: ellipse(x, GROUND - WHEEL_R, WHEEL_R), fill: 'deep', depth: 0.5 },
    { d: ellipse(x, GROUND - WHEEL_R, 9), fill: 'white', line: 4 },
    { d: line([x, GROUND - WHEEL_R - 9], [x, GROUND - WHEEL_R - 20]), line: 4 },
  ],
})

const freightTruck: Icon = {
  name: 'freight-truck',
  frames: 180,
  still: 40,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 264], s: [96, 96], shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 30), fill: 'tint', depth: 1 },
        { d: rect(PANEL.x, GROUND, PANEL.w, PANEL.y + PANEL.h - GROUND, 0), fill: 'grey', line: false },
        { d: line([PANEL.x, GROUND], [PANEL.x + PANEL.w, GROUND]), line: 4 },
        ...[-150, -50, 50, 150].map((x): Shape => ({ d: line([x - 20, GROUND + 20], [x + 20, GROUND + 20]), line: 4, round: true })),
      ],
    },
    { id: 'frame', parent: 'panel', shapes: [{ d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 30), line: false }] },
    // the truck, clipped to the frame so it can drive out of it
    {
      id: 'truck',
      parent: 'panel',
      clip: 'frame',
      p: DRIVE,
      m: hit(LOADED, [0, 6], 0.5),
      shapes: [
        { d: rect(-176, GROUND - 66, 240, 22, 6), fill: 'deep', depth: 0.6 },
        { d: rect(66, GROUND - 130, 104, 86, 18), fill: 'main', depth: 0.8 },
        { d: rect(104, GROUND - 116, 52, 36, 8), fill: 'white', line: 4 },
        { d: rect(160, GROUND - 66, 22, 16, 4), fill: 'gold', line: 4 },
      ],
    },
    ...WHEELS.map((x) => ({ ...wheel(x), clip: 'frame' })),
    // the container: drops onto the bed, rides away, and is gone when the truck comes back
    {
      parent: 'truck',
      clip: 'frame',
      a: [-56, GROUND - 66],
      p: [-56, GROUND - 66],
      m: [{ p: [[FALL, [0, -150], IN], [LOADED, [0, 0]]] }, twinkle(DROP)],
      op: GONE,
      shapes: [
        { d: rect(-170, GROUND - 170, 228, 104, 10), fill: 'gold', depth: 0.8 },
        ...[-130, -90, -50, -10, 30].map((x): Shape => ({ d: line([x, GROUND - 156], [x, GROUND - 80]), line: 4 })),
      ],
    },
    { parent: 'panel', shapes: [{ d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 30) }] },
    glow('root', [196, -190], 22, popIn(LOADED + 2, LEAVE + 20)),
    glow('root', [-216, -40], 15, popIn(STOPPED - 4, 150)),
  ],
}

export default freightTruck
