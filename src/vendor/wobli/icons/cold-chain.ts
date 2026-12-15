// Cold Chain
import { arc, ellipse, line, rect } from '../engine.ts'
import { glint, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A cooler box stands beside its thermometer, the reading low in the blue. Heat pulses in from the side twice; each time
// the reading creeps up toward the red, the snowflake on the lid gives a turn and the reading drops back into the blue.
// After the second push a check pops on: the box held its temperature. The check goes after the hold.
const BOX = { x: -190, y: -60, w: 230, h: 180 }
const FLAKE: Vec = [-75, 25]
const TUBE = { x: 110, top: -150, bottom: 90, w: 34 } // the thermometer's tube, upright
const BULB: Vec = [TUBE.x, TUBE.bottom + 18]
const LEVEL = 100 // the mercury's height, at rest
const CREEP = 96 // how far a push lifts it
const SUN: Vec = [200, -40] // where the heat comes from, on the face

const PUSHES = [14, 62] // the heat pulses in
const HOLD = 12 // frames the reading stays up
const COOL = 14 // the snowflake turns, the reading drops
const OK_AT = PUSHES[1] + HOLD + COOL + 14
const DONE = 150

const heat = (t: number, r: number): Layer => {
  const c = facePoint(...SUN)
  return { parent: 'root', a: c, p: c, m: glint(t, 100), shapes: [{ d: arc(c[0], c[1], r, 145, 215), line: 8, round: true }] }
}

const coldChain: Icon = {
  name: 'cold-chain',
  frames: 180,
  still: OK_AT + 20,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        // the cooler: body, lid and handle as their own slabs
        { d: rect(BOX.x, BOX.y, BOX.w, BOX.h, 22), fill: 'white', depth: 1 },
        { d: rect(BOX.x - 10, BOX.y - 40, BOX.w + 20, 50, 18), fill: 'deep', depth: 0.8 },
        { d: rect(BOX.x + 60, BOX.y - 64, BOX.w - 120, 30, 10), fill: 'grey', depth: 0.5 },
        { d: rect(BOX.x + 24, BOX.y + 40, BOX.w - 48, 90, 14), fill: 'tint', depth: 0.2 },
        // the thermometer: tube and bulb, red band at the top, blue below
        { d: rect(TUBE.x - TUBE.w / 2, TUBE.top, TUBE.w, TUBE.bottom - TUBE.top + 10, TUBE.w / 2), fill: 'white', depth: 0.6 },
        { d: rect(TUBE.x - 9, TUBE.top + 12, 18, 54, 9), fill: 'hot', line: 3 },
        ...[-110, -70, -30, 10, 50].map((y): Shape => ({ d: line([TUBE.x + 20, y], [TUBE.x + 34, y]), line: 4 })),
        { d: ellipse(BULB[0], BULB[1], 30), fill: 'main', depth: 0.6 },
      ],
    },
    // the mercury, rising from the bulb: creeps up under each push, drops back as the box cools it
    {
      parent: 'face',
      a: [TUBE.x, TUBE.bottom],
      p: [TUBE.x, TUBE.bottom],
      s: PUSHES.flatMap((t) => outAndBack<Vec>([100, 100], [100, ((LEVEL + CREEP) / LEVEL) * 100], t, 12, t + HOLD + 4, COOL)),
      shapes: [{ d: rect(TUBE.x - 9, TUBE.bottom - LEVEL, 18, LEVEL + 10, 9), fill: 'main', line: 3 }],
    },
    // the snowflake on the cooler: gives a turn every time it pushes the reading back down
    {
      parent: 'face',
      a: FLAKE,
      p: FLAKE,
      r: PUSHES.flatMap((t, i) => springTurn(60 * (i + 1), t + HOLD, 0.7, 60 * i)),
      shapes: [
        { d: ellipse(FLAKE[0], FLAKE[1], 40), fill: 'deep', depth: 0.3 },
        ...[0, 60, 120].map((deg): Shape => {
          const a = (deg * Math.PI) / 180
          const [dx, dy] = [Math.cos(a) * 26, Math.sin(a) * 26]
          return { d: line([FLAKE[0] - dx, FLAKE[1] - dy], [FLAKE[0] + dx, FLAKE[1] + dy]), line: 6, round: true }
        }),
      ],
    },
    ...PUSHES.flatMap((t) => [heat(t, 46), heat(t + 4, 76)]),
    { parent: 'face', a: [BOX.x + BOX.w - 10, BOX.y - 30], p: [BOX.x + BOX.w - 10, BOX.y - 30], s: popScale(OK_AT, DONE), shapes: checkBadge([BOX.x + BOX.w - 10, BOX.y - 30], 30, 0.6) },
    glow('root', [-80, -200], 22, popIn(OK_AT + 4, DONE - 10)),
    glow('root', [-206, 110], 15, popIn(OK_AT + 10, DONE - 6)),
  ],
}

export default coldChain
