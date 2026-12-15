// Drone Delivery
import { at, line, rect } from '../engine.ts'
import { EASY, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, popIn } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A drone hovers high over a landing pad with a parcel hanging under it, its rotors whirring. It lowers the parcel on its
// cable down onto the pad, which takes the hit, then unhooks, reels the cable in and climbs a little; a check pops on, with a
// sparkle. After the hold it drops back, lowers the cable, hooks the parcel and lifts it back up.
const PAD_Y = 150 // the pad's top
const HANG = -86 // the parcel's top while it hangs under the drone
const BOX = { w: 76, h: 60 }
const GROUND = PAD_Y - BOX.h // the parcel's top once it sits on the pad
const LOWER = 14 // the parcel goes down
const LANDED = 44
const UNHOOK = 50 // the cable reels in
const REELED = 64
const CLIMB_TO = -26 // how far the drone climbs once free
const DESCEND = 118 // the drone comes back down
const HOOK = 136 // the cable has reached the parcel
const LIFT = 140 // and lifts it
const LIFTED = 170
const HOOK_Y = -112 // the cable's top, under the drone's body, at rest

const BOX_TOP: Track<number> = [[LOWER, HANG, EASY], [LANDED, GROUND, 0], [LIFT, GROUND, EASY], [LIFTED, HANG]]
const CABLE_END: Track<number> = [[LOWER, HANG, EASY], [LANDED, GROUND, 0], [UNHOOK, GROUND, EASY], [REELED, HANG, 0], [DESCEND, HANG, EASY], [HOOK, GROUND, 0], [LIFT, GROUND, EASY], [LIFTED, HANG]]
const CLIMB: Track<number> = [[UNHOOK, 0, SOFT], [REELED + 6, CLIMB_TO, 0], [DESCEND, CLIMB_TO, EASY], [HOOK, 0]]
// the cable, redrawn every other frame between the drone's hook and wherever its end is
const CABLE: Track<string> = Array.from({ length: 91 }, (_, k): Key<string> => {
  const f = k * 2
  return [f, line([0, HOOK_Y + at(CLIMB, f)], [0, at(CABLE_END, f)]), 0]
})

// rotors whirr: each blade squashes and stretches every few frames, six frames a turn so the loop closes
const WHIRR: Track<Vec> = Array.from({ length: 31 }, (_, k): ReadonlyArray<Key<Vec>> => [[k * 6, [100, 100], EASY], [k * 6 + 3, [35, 100], EASY]]).flat().filter(([t]) => t <= 180)

const rotor = (x: number) => ({
  parent: 'drone',
  a: [x, -160] as Vec,
  p: [x, -160] as Vec,
  s: WHIRR,
  shapes: [{ d: rect(x - 46, -166, 92, 12, 6), fill: 'grey', depth: 0.3 } as Shape],
})

const droneDelivery: Icon = {
  name: 'drone-delivery',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 236], s: [96, 96], shapes: [] },
    { id: 'scene', parent: 'root', tilt: FACE, shapes: [] },
    {
      id: 'pad',
      parent: 'scene',
      a: [0, PAD_Y],
      p: [0, PAD_Y],
      m: hit(LANDED, [0, 6], 0.5),
      shapes: [
        { d: rect(-130, PAD_Y, 260, 30, 12), fill: 'grey', depth: 1 },
        ...[-80, -20, 40].map((x): Shape => ({ d: rect(x, PAD_Y + 8, 40, 14, 4), fill: 'gold' })),
      ],
    },
    { parent: 'scene', shapes: [{ d: CABLE, line: 4 }] },
    {
      parent: 'scene',
      p: BOX_TOP.map(([t, y, e]): Key<Vec> => [t, [0, y], e]),
      shapes: [
        { d: rect(-BOX.w / 2, 0, BOX.w, BOX.h, 8), fill: 'gold', depth: 0.7 },
        { d: rect(-9, 0, 18, BOX.h, 2), fill: 'paper', depth: 0.1 },
      ],
    },
    {
      id: 'drone',
      parent: 'scene',
      p: CLIMB.map(([t, y, e]): Key<Vec> => [t, [0, y], e]),
      shapes: [
        { d: line([-100, -150], [-60, -130]), line: 8, round: true },
        { d: line([100, -150], [60, -130]), line: 8, round: true },
        { d: rect(-66, -150, 132, 40, 18), fill: 'deep', depth: 0.8 },
        { d: rect(-22, -142, 44, 20, 8), fill: 'tint', depth: 0.2 },
        { d: line([-100, -160], [-100, -148]), line: 6 },
        { d: line([100, -160], [100, -148]), line: 6 },
      ],
    },
    rotor(-100),
    rotor(100),
    { parent: 'scene', a: [64, GROUND - 6], p: [64, GROUND - 6], m: popIn(REELED, DESCEND - 6), shapes: checkBadge([64, GROUND - 6], 24, 0.5) },
    glow('root', [190, -150], 22, popIn(REELED + 2, DESCEND - 10)),
    glow('root', [-200, 0], 15, popIn(REELED + 8, DESCEND - 4)),
  ],
}

export default droneDelivery
