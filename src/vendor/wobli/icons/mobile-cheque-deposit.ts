// Mobile Cheque Deposit
import { line, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, checkBadge, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A phone holds a paper cheque in its camera view. The corner brackets snap in around it and the shutter button is pressed;
// the screen flashes white, the phone buzzes, and a green check pops onto the cheque: deposited, with a sparkle. After the
// hold the check and the brackets go and the camera waits again.
const LOCK = 10 // the brackets snap in
const TAP = 26 // the shutter goes down
const RELEASE = 32
const PUSH: Vec = [-1.3, 5.9] // 6px of the extrusion: the button sinks along its own side
const FLASH = RELEASE // the screen flashes
const DONE = FLASH + 12 // the check pops on
const CLEAR = 136
const CHEQUE = { x: -60, y: -80, w: 120, h: 70 }
const BADGE: Vec = [CHEQUE.x + CHEQUE.w - 4, CHEQUE.y + CHEQUE.h - 4]
const SHUTTER: Vec = [0, 96]

// the cheque in view: a pale slip with the payee and amount lines, a box for the figure and a signature
const cheque = (): ReadonlyArray<Shape> => {
  const { x, y, w, h } = CHEQUE
  return [
    { d: rect(x, y, w, h, 8), fill: 'white', depth: 0.3 },
    { d: line([x + 12, y + 18], [x + 64, y + 18]), line: 4 },
    { d: rect(x + 76, y + 10, 34, 18, 5), fill: 'gold' },
    { d: line([x + 12, y + 38], [x + w - 12, y + 38]), line: 3 },
    { d: line([x + 60, y + 58], [x + 70, y + 50], [x + 78, y + 58], [x + 86, y + 50], [x + 104, y + 54]), line: 3, round: true },
  ]
}

// four corner brackets around the cheque, the camera locking on
const BRACKETS: ReadonlyArray<Shape> = [-1, 1].flatMap((sx) =>
  [-1, 1].map((sy): Shape => {
    const [cx, cy] = [sx * (CHEQUE.w / 2 + 6), CHEQUE.y + CHEQUE.h / 2 + sy * (CHEQUE.h / 2 + 6)]
    return { d: line([cx, cy - sy * 16], [cx, cy], [cx - sx * 16, cy]), line: 6 }
  }),
)

const mobileChequeDeposit: Icon = {
  name: 'mobile-cheque-deposit',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 260], s: [104, 104], shapes: [] },
    { id: 'phone', parent: 'root', tilt: FACE, a: [0, 150], p: [0, 150], m: buzz(DONE, 3, 4), shapes: phoneBody(32, 'deep') },
    { parent: 'phone', shapes: [{ d: PHONE_SCREEN(22), fill: 'tint' }, ...cheque()] },
    { parent: 'phone', a: [0, CHEQUE.y + CHEQUE.h / 2], p: [0, CHEQUE.y + CHEQUE.h / 2], s: popScale(LOCK, CLEAR), shapes: BRACKETS },
    // the flash: the screen goes white for a moment
    { parent: 'phone', ip: FLASH, op: FLASH + 5, shapes: [{ d: PHONE_SCREEN(22), fill: 'white' }] },
    {
      parent: 'phone',
      m: { p: outAndBack<Vec>([0, 0], PUSH, TAP, 4, RELEASE, 6), x: outAndBack(0, -6, TAP, 4, RELEASE, 6) },
      shapes: [
        { d: rect(SHUTTER[0] - 26, SHUTTER[1] - 26, 52, 52, 26), fill: 'white', depth: 0.5 },
        { d: rect(SHUTTER[0] - 16, SHUTTER[1] - 16, 32, 32, 16), fill: 'main' },
      ],
    },
    { parent: 'phone', a: BADGE, p: BADGE, m: popIn(DONE, CLEAR), shapes: checkBadge(BADGE, 24, 0.5) },
    glow('root', [170, -180], 22, popIn(DONE + 4, CLEAR - 8)),
    glow('root', [-170, -100], 15, popIn(DONE + 10, CLEAR - 2)),
  ],
}

export default mobileChequeDeposit
