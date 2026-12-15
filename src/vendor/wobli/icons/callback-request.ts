// Callback Request
import { arc, ellipse, line, poly, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, glow, outAndBack, phoneBody, popIn, wave } from '../parts.ts'
import type { Icon, Track, Vec } from '../engine.ts'

// A phone shows a call back button. It is tapped and sinks; a curved arrow sweeps out from the phone, round and back into it,
// and as its head lands the phone rings: it buzzes, waves ring out and the answer button turns green, with a sparkle. After the
// hold the arrow draws back, the button settles and the phone waits again.
const TAP = 10 // the call back button goes down
const RELEASE = 16
const PUSH: Vec = [-1.3, 5.9] // 6px of the extrusion: the button sinks along its own side
const SWEEP = RELEASE + 2 // the arrow starts out of the phone
const SWEEP_LEN = 30
const RING = SWEEP + SWEEP_LEN // the arrow lands: the phone rings
const CALM = 128 // the ring stops
const UNDRAW = 140

// the arrow: an arc round the phone's top right, out from its side and back into its top, its head at the end
const C: Vec = [70, -70] // the arc's centre on the face
const AR = 150
const FROM = 60
const TO = -150
const ARROW: Track<number> = [[SWEEP, 0, EASY], [RING, 1, 0], [UNDRAW, 1, IN], [UNDRAW + 18, 0]]
const end = (deg: number): Vec => [C[0] + Math.cos((deg * Math.PI) / 180) * AR, C[1] + Math.sin((deg * Math.PI) / 180) * AR]
const HEAD = end(TO)
const head = (): string => {
  // pointing along the arc's direction of travel (counter clockwise, from FROM down to TO)
  const b = (TO * Math.PI) / 180
  const [tx, ty] = [Math.sin(b), -Math.cos(b)]
  const [nx, ny] = [Math.cos(b), Math.sin(b)]
  return poly([[HEAD[0] + tx * 26, HEAD[1] + ty * 26], [HEAD[0] - tx * 6 + nx * 20, HEAD[1] - ty * 6 + ny * 20], [HEAD[0] - tx * 6 - nx * 20, HEAD[1] - ty * 6 - ny * 20]], 3)
}

const BTN: Vec = [0, 84] // the call back button on the screen

const callbackRequest: Icon = {
  name: 'callback-request',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [226, 270], s: [100, 100], shapes: [] },
    { id: 'phone', parent: 'root', tilt: FACE, a: [0, 150], p: [0, 150], m: [buzz(RING, 4, 6), buzz(RING + 30, 4, 6)], shapes: phoneBody(32, 'deep') },
    {
      parent: 'phone',
      shapes: [
        { d: PHONE_SCREEN(22), fill: 'tint' },
        { d: ellipse(0, -60, 34), fill: 'white', depth: 0.4 },
        { d: ellipse(0, -68, 12), fill: 'main' },
        { d: 'M-20 -40A20 16 0 0 1 20 -40Z', fill: 'main' },
        { d: line([-40, 4], [40, 4]), line: 5 },
        { d: line([-26, 24], [26, 24]), line: 4 },
      ],
    },
    {
      parent: 'phone',
      m: { p: outAndBack<Vec>([0, 0], PUSH, TAP, 4, RELEASE, 6), x: outAndBack(0, -6, TAP, 4, RELEASE, 6) },
      shapes: [{ d: rect(BTN[0] - 50, BTN[1] - 20, 100, 40, 20), fill: 'white', depth: 0.4 }],
    },
    { parent: 'phone', a: BTN, p: BTN, m: popIn(RING, CALM), shapes: [{ d: rect(BTN[0] - 50, BTN[1] - 20, 100, 40, 20), fill: 'ok', depth: 0.4 }] },
    { parent: 'phone', shapes: [{ d: 'M-14 84C-14 76 -8 72 0 72C8 72 14 76 14 84', line: 5, round: true }] },
    { parent: 'phone', shapes: [{ d: arc(C[0], C[1], AR, FROM, TO), line: 10, round: true, trim: ARROW }] },
    { parent: 'phone', a: HEAD, p: HEAD, m: popIn(RING - 2, UNDRAW), shapes: [{ d: head(), fill: 'main', depth: 0.5 }] },
    wave('phone', [0, -60], 90, RING),
    wave('phone', [0, -60], 90, RING + 30),
    glow('root', [190, -150], 22, popIn(RING + 4, CALM - 8)),
    glow('root', [-170, -110], 15, popIn(RING + 10, CALM - 2)),
  ],
}

export default callbackRequest
