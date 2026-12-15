// Car Unlock App
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, CAR, CURSOR, PHONE_SCREEN, carSide, facePoint, glow, outAndBack, phoneBody, popIn, popScale, shackle, wave } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// The pointer glides onto the phone and presses the unlock button, which sinks under it. On the release the car's lights
// flash twice, a ring leaves its roof and the padlock over it springs open. After the hold the padlock snaps shut on its own,
// the lights giving a single flash as it locks.
const TAP = 30 // the press goes down
const UNLOCK = TAP + 6 // released: lights, ring and padlock
const FLASH_GAP = 16
const RELOCK = 130 // the padlock snaps shut, one flash
const GLIDE = 22

const BUTTON: Vec = [0, 24]
const PUSH: Vec = [-1.5, 7]
const TIP = facePoint(12, BUTTON[1] + 8)
const FROM: Vec = [104, 70]

// the lock over the car's roof: body, keyhole, and the shackle that lifts and swings about its right leg
const LOCK: Vec = [0, -222]
const LEG: Vec = [LOCK[0] + 17, LOCK[1] - 12]
const TAIL_LIGHT: Vec = [CAR.tail - 6, -80]

const flash = (t: number): Track<Vec> => outAndBack<Vec>([0, 0], [100, 100], t, 5, t + 9, 6)
const FLASHES: Track<Vec> = [[0, [0, 0]], ...flash(UNLOCK), ...flash(UNLOCK + FLASH_GAP), ...flash(RELOCK + 10)]

const light = ([x, y]: Vec, fill: Shape['fill']): Layer => ({
  parent: 'car',
  a: [x, y],
  p: [x, y],
  s: FLASHES,
  shapes: [{ d: ellipse(x, y, 22), fill, depth: 0.2 }],
})

const carUnlockApp: Icon = {
  name: 'car-unlock-app',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 300], s: [84, 84], shapes: [] },
    wave('root', facePoint(80, -170), 120, UNLOCK, -60, -20),
    { id: 'car', parent: 'root', p: facePoint(80, 0), tilt: FACE, shapes: [] },
    light(CAR.light, 'gold'),
    light(TAIL_LIGHT, 'hot'),
    { parent: 'car', shapes: [...carSide(), { d: rect(TAIL_LIGHT[0] - 4, TAIL_LIGHT[1] - 8, 10, 16, 3), fill: 'hot', depth: 0.3 }] },
    // the padlock over the roof
    { id: 'lock', parent: 'car', shapes: [] },
    {
      parent: 'lock',
      a: LEG,
      p: outAndBack<Vec>(LEG, [LEG[0], LEG[1] - 16], UNLOCK, 14, RELOCK, 10),
      r: outAndBack(0, -32, UNLOCK, 14, RELOCK, 10),
      shapes: [{ d: shackle(46, 11, LOCK[1] - 12, 22), fill: 'grey', depth: 0.5 }],
    },
    {
      parent: 'lock',
      shapes: [
        { d: rect(LOCK[0] - 32, LOCK[1] - 14, 64, 52, 12), fill: 'gold', depth: 0.8 },
        { d: ellipse(LOCK[0], LOCK[1] + 6, 7), fill: 'ink', line: false },
        { d: line([LOCK[0], LOCK[1] + 8], [LOCK[0], LOCK[1] + 22]), line: 6, round: true },
      ],
    },
    // the phone in front, to the left
    { id: 'phone', parent: 'root', p: [-150, 70], s: [64, 64], shapes: [] },
    { parent: 'phone', tilt: FACE, shapes: phoneBody(32, 'deep') },
    {
      parent: 'phone',
      tilt: FACE,
      shapes: [
        { d: PHONE_SCREEN(22), fill: 'tint' },
        { d: pill(-22, -128, 44, 12), fill: 'ink', line: false },
        { d: rect(-46, -86, 92, 50, 12), fill: 'white', depth: 0.3 },
        { d: line([-30, -62], [24, -62]), line: 6, round: true },
      ],
    },
    {
      parent: 'phone',
      tilt: FACE,
      p: outAndBack<Vec>([0, 0], PUSH, TAP, 5, UNLOCK, 6),
      shapes: [
        { d: ellipse(BUTTON[0], BUTTON[1], 42), fill: 'main', depth: 0.6 },
        { d: rect(BUTTON[0] - 15, BUTTON[1] - 4, 30, 24, 6), fill: 'white', line: 4 },
        { d: shackle(22, 6, BUTTON[1] - 4, 8), fill: 'white', line: 4 },
      ],
    },
    {
      parent: 'phone',
      p: TIP,
      ip: TAP - GLIDE - 4,
      op: UNLOCK + 50,
      m: [{ p: outAndBack<Vec>(FROM, [0, 0], TAP - GLIDE, GLIDE - 2, UNLOCK + 12, 22) }, { s: popScale(TAP - GLIDE - 4, UNLOCK + 18) }],
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [-120, -250], 22, popIn(UNLOCK + 10, RELOCK - 8)),
    glow('root', [200, -150], 15, popIn(UNLOCK + 16, RELOCK - 2)),
  ],
}

export default carUnlockApp
