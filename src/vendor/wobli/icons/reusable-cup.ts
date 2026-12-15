// Reusable Cup
import { poly, rect } from '../engine.ts'
import { EASY, IN, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, coin, glow, numeral, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A reusable cup stands under a refill tap, with a rewards counter beside it. The tap pours, the drink rises up the cup and the
// pour stops; the counter rolls from 4 to 5 and a coin pops up over it, with a sparkle. After the hold the cup drains back and
// the counter returns to 4.
const POUR = 10 // the tap opens
const POUR_LEN = 34
const POURED = POUR + POUR_LEN
const COUNT_AT = POURED + 2
const RESET = 130
const RESET_LEN = 22
const CUP_TOP = -40
const CUP_BOTTOM = 140
const CUP = poly([[-80, CUP_TOP], [80, CUP_TOP], [62, CUP_BOTTOM], [-62, CUP_BOTTOM]], [6, 6, 14, 14])
const NOZZLE: Vec = [0, -110]
const LEVEL: Track<Vec> = [[POUR + 4, [0, 190], EASY], [POURED, [0, 0], 0], [RESET, [0, 0], IN], [RESET + RESET_LEN, [0, 190]]]
const STREAM: Track<Vec> = [[POUR, [100, 0], EASY], [POUR + 6, [100, 100], 0], [POURED - 4, [100, 100], EASY], [POURED, [100, 0]]]

const COUNTER = { x: 120, y: 40, w: 110, h: 64 }
const digit = (n: number) => numeral(n, COUNTER.x + 62, COUNTER.y + 14, 24, 36)
const COUNT: Track<string> = [[COUNT_AT, digit(4), SNAP], [COUNT_AT + 6, digit(5), 0], [RESET, digit(5), SNAP], [RESET + 8, digit(4)]]
const COIN_AT: Vec = [COUNTER.x + COUNTER.w / 2, COUNTER.y - 40]

const leaf = ([x, y]: Vec): Shape => ({ d: poly([[x - 14, y + 12], [x - 12, y - 6], [x + 2, y - 16], [x + 16, y - 14], [x + 12, y + 2], [x, y + 12]], [2, 10, 5, 2, 10, 6]), fill: 'ok', depth: 0.3 })

const reusableCup: Icon = {
  name: 'reusable-cup',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [226, 250], s: [96, 96], shapes: [] },
    {
      id: 'scene',
      parent: 'root',
      tilt: FACE,
      shapes: [
        // the tap
        { d: rect(-120, -190, 160, 50, 16), fill: 'grey', depth: 0.8 },
        { d: rect(-20, -146, 40, 30, 8), fill: 'grey', depth: 0.6 },
      ],
    },
    // the stream from the tap, growing down from the nozzle
    { parent: 'scene', a: NOZZLE, p: NOZZLE, s: STREAM, ip: POUR, op: POURED, shapes: [{ d: rect(-10, NOZZLE[1], 20, CUP_BOTTOM - 20 - NOZZLE[1], 10), fill: 'gold' }] },
    { id: 'cup', parent: 'scene', shapes: [{ d: CUP, fill: 'tint', depth: 0.8 }] },
    { parent: 'cup', clip: 'cup', p: LEVEL, shapes: [{ d: rect(-90, CUP_TOP + 18, 180, 200), fill: 'gold', line: false }] },
    { parent: 'cup', shapes: [{ d: rect(-76, 28, 152, 46, 6), fill: 'ok', depth: 0.2 }, leaf([0, 51])] },
    { parent: 'cup', shapes: [{ d: rect(-90, CUP_TOP - 26, 180, 30, 12), fill: 'main', depth: 0.6 }] },
    {
      parent: 'scene',
      shapes: [
        { d: rect(COUNTER.x, COUNTER.y, COUNTER.w, COUNTER.h, 20), fill: 'white', depth: 0.7 },
        leaf([COUNTER.x + 30, COUNTER.y + 32]),
        { d: COUNT, line: 6 },
      ],
    },
    { parent: 'scene', p: COIN_AT, m: popIn(COUNT_AT, RESET - 4), shapes: coin(26, 0.5) },
    glow('root', [200, -190], 22, popIn(COUNT_AT + 4, RESET - 8)),
    glow('root', [-200, -60], 15, popIn(COUNT_AT + 10, RESET - 2)),
  ],
}

export default reusableCup
