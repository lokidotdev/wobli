// Customs Clearance
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, check, glow, hit, outAndBack, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A parcel rides along a belt into the frame and stops at the customs gate. The stamp comes down on it, the parcel takes the
// hit and a green approval mark is left on its side; the barrier lifts, the parcel rides on through and out of the frame,
// and the barrier comes back down behind it.
const PANEL = { x: -210, y: -170, w: 420, h: 290 }
const BELT = 70 // the belt's top
const GATE_X = 70 // the barrier's post
const BOX = { w: 110, h: 90 }
const WAIT_X = -60 // where the parcel stops, its centre
const IN_FROM = -340
const OUT_TO = 360
const STAMP_UP = -120 // how far above its strike the stamp waits

const ARRIVE = 6 // the parcel rides in
const ARRIVE_LEN = 26
const STAMP = ARRIVE + ARRIVE_LEN + 8 // the stamp comes down
const STRIKE = STAMP + 8
const LIFT = STRIKE + 16 // the barrier lifts
const LIFT_LEN = 16
const GO = LIFT + 8 // the parcel rides on out
const GO_LEN = 28
const LOWER = GO + GO_LEN // the barrier comes down

const RIDE: Track<Vec> = [[ARRIVE, [IN_FROM - WAIT_X, 0], SOFT], [ARRIVE + ARRIVE_LEN, [0, 0], 0], [GO, [0, 0], IN], [GO + GO_LEN, [OUT_TO - WAIT_X, 0]]]
const STAMP_AT: Vec = [WAIT_X + 30, BELT - BOX.h] // the stamp's face, where it strikes
const BOX_MID: Vec = [WAIT_X, BELT - BOX.h / 2]

const customsClearance: Icon = {
  name: 'customs-clearance',
  frames: 180,
  still: STRIKE + 16,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 266], s: [96, 96], shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 30), fill: 'tint', depth: 1 },
        { d: rect(PANEL.x, BELT, PANEL.w, 30, 0), fill: 'deep', line: false },
        { d: line([PANEL.x, BELT], [PANEL.x + PANEL.w, BELT]), line: 4 },
        ...[-160, -100, -40, 20, 80, 140].map((x): Shape => ({ d: ellipse(x, BELT + 15, 8), fill: 'grey', line: 3 })),
        // the gate's post
        { d: rect(GATE_X - 14, -80, 28, BELT + 80, 6), fill: 'white', depth: 0.6 },
      ],
    },
    { id: 'frame', parent: 'panel', shapes: [{ d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 30), line: false }] },
    // the parcel, with the approval mark it is given
    {
      id: 'box',
      parent: 'panel',
      clip: 'frame',
      p: RIDE,
      m: hit(STRIKE, [0, 8], 0.5),
      shapes: [
        { d: rect(WAIT_X - BOX.w / 2, BELT - BOX.h, BOX.w, BOX.h, 8), fill: 'gold', depth: 0.8 },
        { d: rect(WAIT_X - 12, BELT - BOX.h, 24, BOX.h, 0), fill: 'white', line: 4 },
      ],
    },
    {
      parent: 'box',
      clip: 'frame',
      a: [WAIT_X + 30, BOX_MID[1] + 12],
      p: [WAIT_X + 30, BOX_MID[1] + 12],
      s: [[STRIKE, [0, 0], SOFT], [STRIKE + 6, [100, 100], 0], [179, [100, 100]]],
      ip: STRIKE,
      shapes: [{ d: ellipse(WAIT_X + 30, BOX_MID[1] + 12, 20), fill: 'ok', line: 4 }, { d: check([WAIT_X + 30, BOX_MID[1] + 12], 20), line: 5 }],
    },
    // the barrier arm, hinged on its post
    {
      parent: 'panel',
      a: [GATE_X, -60],
      p: [GATE_X, -60],
      r: outAndBack(0, -70, LIFT, LIFT_LEN, LOWER, LIFT_LEN),
      shapes: [
        { d: rect(GATE_X - 160, -72, 180, 24, 12), fill: 'white', depth: 0.5 },
        ...[-130, -80, -30].map((x): Shape => ({ d: rect(GATE_X + x, -72, 22, 24, 0), fill: 'main', line: 4 })),
        { d: ellipse(GATE_X, -60, 10), fill: 'grey', line: 4 },
      ],
    },
    // the stamp: comes down on the parcel and lifts back
    {
      parent: 'panel',
      a: STAMP_AT,
      p: STAMP_AT,
      m: { p: [[STAMP, [0, STAMP_UP], IN], [STRIKE, [0, 0], 0], [STRIKE + 4, [0, 0], SOFT], [STRIKE + 18, [0, STAMP_UP]]] },
      s: [[STAMP - 10, [0, 0], SOFT], [STAMP, [100, 100], 0], [STRIKE + 18, [100, 100], IN], [STRIKE + 28, [0, 0]]],
      shapes: [
        { d: rect(WAIT_X + 8, BELT - BOX.h - 26, 44, 26, 6), fill: 'deep', depth: 0.6 },
        { d: rect(WAIT_X + 22, BELT - BOX.h - 80, 16, 56, 4), fill: 'grey', depth: 0.5 },
        { d: ellipse(WAIT_X + 30, BELT - BOX.h - 86, 18), fill: 'main', depth: 0.6 },
      ],
    },
    { parent: 'panel', shapes: [{ d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 30) }] },
    glow('root', [196, -190], 22, popIn(STRIKE + 2, GO)),
    glow('root', [-214, -80], 15, popIn(STRIKE + 8, GO + 6)),
  ],
}

export default customsClearance
