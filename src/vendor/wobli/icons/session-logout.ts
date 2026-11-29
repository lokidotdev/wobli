// Session Logout
import { ellipse, line, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LAP, LINE, facePoint, glow, hit, laptop, outAndBack, popIn, popScale, shackle, wave } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A laptop shows an open door. The door swings shut on its hinge, a padlock pops up beside it, and its shackle clicks down;
// the laptop takes the click and a ripple leaves the lock. After a hold the shackle lifts, the lock goes, and the door
// swings open again along the path it closed on.
const DOOR = { x: -78, y: LAP.y + 18, w: 78, h: 104 } // the doorway
const HINGE: Vec = [DOOR.x + 6, DOOR.y + DOOR.h / 2]
const LOCK: Vec = [58, LAP.y + 80] // the padlock body's centre
const SHUT = 12 // the door starts to close
const SWING = 22
const LOCK_IN = SHUT + SWING + 2 // the padlock pops up
const CLICK = LOCK_IN + 22 // the shackle lands
const LIFT = 128 // the shackle lifts
const LOCK_OUT = LIFT + 14 // the padlock leaves
const OPEN = LOCK_OUT + 4 // the door swings open

const sessionLogout: Icon = {
  name: 'session-logout',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 300], s: [118, 118], shapes: [] },
    wave('root', facePoint(LOCK[0], LOCK[1] - 30), 56, CLICK - 2, -70, -10),
    { id: 'lap', parent: 'root', tilt: FACE, m: hit(CLICK, [0, 4], 0.5), shapes: laptop('grey').map((sh, i): Shape => (i === 0 ? { ...sh, fill: 'white' } : sh)) },
    // the doorway: a dark opening in a frame
    {
      parent: 'lap',
      shapes: [
        { d: rect(DOOR.x - 8, DOOR.y - 8, DOOR.w + 16, DOOR.h + 12, 8), fill: 'white', depth: 0.3 },
        { d: rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h, 4), fill: 'deep' },
      ],
    },
    // the door: narrow while open, swings to fill the doorway on its hinge, and back
    {
      parent: 'lap',
      a: HINGE,
      p: HINGE,
      s: outAndBack<Vec>([34, 100], [100, 100], SHUT, SWING, OPEN, SWING),
      shapes: [
        { d: rect(DOOR.x + 2, DOOR.y + 2, DOOR.w - 4, DOOR.h - 4, 4), fill: 'main', depth: 0.4 },
        { d: ellipse(DOOR.x + DOOR.w - 16, DOOR.y + DOOR.h / 2 + 4, 6), fill: 'gold', line: 4 },
      ],
    },
    // the padlock: pops up beside the door, its shackle clicks down and later lifts
    { id: 'lock', parent: 'lap', a: LOCK, p: LOCK, s: popScale(LOCK_IN, LOCK_OUT), shapes: [] },
    {
      parent: 'lock',
      a: [0, 0],
      p: [LOCK[0], 0], // the shackle is drawn about x 0: this sets it over the body
      m: { p: [[CLICK - 12, [0, -14], IN], [CLICK, [0, 0], 0], [LIFT, [0, 0], SOFT], [LIFT + 12, [0, -14]]] },
      shapes: [{ d: shackle(44, 10, LOCK[1] - 14, 18), fill: 'grey', depth: 0.5 }],
    },
    {
      parent: 'lock',
      shapes: [
        { d: rect(LOCK[0] - 30, LOCK[1] - 18, 60, 48, 10), fill: 'gold', depth: 0.6 },
        { d: line([LOCK[0], LOCK[1]], [LOCK[0], LOCK[1] + 12]), line: 6, round: true },
      ],
    },
    glow('root', [-170, -170], 20, popIn(CLICK + 4, LIFT - 14)),
    glow('root', [158, -196], 14, popIn(CLICK + 10, LIFT - 8)),
  ],
}

export default sessionLogout
