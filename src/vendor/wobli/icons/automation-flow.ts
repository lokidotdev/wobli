// Automation Flow
import { ellipse, poly, rect } from '../engine.ts'
import { EASY, IN, POP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, facePoint, glow, hit, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Layer, Vec } from '../engine.ts'

// An If block and a Then block wait apart. The Then block slides in and snaps onto the If block's tab, and the pair takes the
// click. Twice a pulse runs from the trigger's bolt across the joint into the action, which bumps as it fires; after the
// second a check pops on its corner. After a hold the check goes and the Then block slides back off.
const IF = { x: -176, y: -54, w: 160, h: 108 }
const THEN = { x: 6, y: -54, w: 160, h: 108 }
const BOLT: Vec = [IF.x + 72, 0]
const SEND: Vec = [THEN.x + 86, 0]
const APART: Vec = [64, -84] // where the Then block waits, along the face
const SLIDE = 8 // the Then block starts in
const SNAP = SLIDE + 18 // it snaps on
const PULSES = [SNAP + 12, SNAP + 42]
const RUN = 22 // a pulse's run from bolt to action
const DONE = PULSES[1] + RUN + 2 // the check pops
const CLEAR = 132 // the check goes
const PART = CLEAR + 10 // the Then block slides off

const pulse = (t: number): Layer => ({
  parent: 'face',
  p: [[t, BOLT, EASY], [t + RUN, SEND]],
  s: [[t - 4, [0, 0], POP], [t + 4, [100, 100], 0], [t + RUN - 6, [100, 100], IN], [t + RUN, [0, 0]]],
  shapes: [{ d: ellipse(0, 0, 13), fill: 'gold', depth: 0.5 }],
})

const automationFlow: Icon = {
  name: 'automation-flow',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 262], s: [96, 96], m: hit(SNAP, [6, 2], 0.6), shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the If block: a tab on its right edge, a lightning bolt for its trigger
    {
      parent: 'face',
      shapes: [
        { d: rect(IF.x, IF.y, IF.w, IF.h, 24), fill: 'main', depth: 0.8 },
        { d: rect(IF.x + IF.w - 6, -18, 34, 36, 9), fill: 'main', depth: 0.8 },
        { d: poly([[BOLT[0] + 8, -34], [BOLT[0] - 18, 6], [BOLT[0] - 2, 6], [BOLT[0] - 10, 34], [BOLT[0] + 18, -8], [BOLT[0] + 2, -8]], 3), fill: 'gold', depth: 0.3 },
      ],
    },
    // the Then block: slides in from apart on the ease in, snaps, slides back off after the hold
    {
      id: 'then',
      parent: 'face',
      p: [[SLIDE, APART, IN], [SNAP, [0, 0], 0], [PART, [0, 0], SOFT], [PART + 24, APART]],
      shapes: [],
    },
    {
      id: 'thenBody',
      parent: 'then',
      a: SEND,
      p: SEND,
      m: { s: PULSES.flatMap((t): ReadonlyArray<readonly [number, Vec, typeof EASY | 0]> => [[t + RUN - 2, [100, 100], EASY], [t + RUN + 4, [108, 108], EASY], [t + RUN + 14, [100, 100], 0]]) },
      shapes: [
        { d: rect(THEN.x, THEN.y, THEN.w, THEN.h, 24), fill: 'ok', depth: 0.8 },
        { d: ellipse(SEND[0], SEND[1], 30), fill: 'white', depth: 0.3 },
        { d: poly([[SEND[0] - 16, SEND[1] - 14], [SEND[0] + 18, SEND[1]], [SEND[0] - 16, SEND[1] + 14], [SEND[0] - 8, SEND[1]]], 3), fill: 'main', line: 4 },
      ],
    },
    ...PULSES.map(pulse),
    ...PULSES.map((t) => wave('root', facePoint(...SEND), 52, t + RUN)),
    { parent: 'then', a: [THEN.x + THEN.w - 10, THEN.y + 8], p: [THEN.x + THEN.w - 10, THEN.y + 8], s: popScale(DONE, CLEAR), shapes: checkBadge([THEN.x + THEN.w - 10, THEN.y + 8], 28, 0.5) },
    glow('root', [-150, -150], 20, popIn(DONE + 6, CLEAR - 16)),
    glow('root', [110, 150], 14, popIn(DONE + 12, CLEAR - 10)),
  ],
}

export default automationFlow
