// Game Download
import { line, pill, rect } from '../engine.ts'
import { EASY, IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, hit, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A game cartridge hangs over a console's slot. It drops in on an ease in and the console takes the hit; a progress bar on the
// console's front fills, and as it tops out a check pops in at its end with a sparkle. After the hold the check goes, the bar
// drains, and the cartridge rises back out of the slot along the way it went in.
const DROP = 12 // the cartridge lets go
const DROP_LEN = 16
const IN_SLOT = DROP + DROP_LEN // it seats: the console takes the hit
const LOAD = IN_SLOT + 6 // the bar starts filling
const LOAD_LEN = 40
const DONE = LOAD + LOAD_LEN
const CLEAR = 130 // the check goes, the bar drains
const RISE = 146 // the cartridge lifts back out
const RISE_LEN = 18

const SLOT_Y = -40 // the top edge of the console, where the slot is
const ABOVE: Vec = [0, -96] // how far above its seat the cartridge hangs

const BAR = { x: -112, y: 64, w: 178, h: 30 }
const bar = (k: number) => pill(BAR.x, BAR.y, Math.max(BAR.h, BAR.w * k), BAR.h)
const LOADING: Track<string> = [[LOAD, bar(0), EASY], [DONE, bar(1), 0], [CLEAR + 4, bar(1), EASY], [CLEAR + 24, bar(0)]]
const CHECK: Vec = [BAR.x + BAR.w + 40, BAR.y + BAR.h / 2]

// the cartridge, seated: a body standing in the slot, its label, the grip ridges along its top
const cartridge = (): ReadonlyArray<Shape> => [
  { d: rect(-70, SLOT_Y - 92, 140, 120, 14), fill: 'main', depth: 0.8 },
  { d: rect(-48, SLOT_Y - 64, 96, 56, 8), fill: 'white', depth: 0.2 },
  { d: line([-30, SLOT_Y - 44], [30, SLOT_Y - 44]), line: 5 },
  { d: line([-30, SLOT_Y - 26], [12, SLOT_Y - 26]), line: 4 },
  ...[-40, -20, 0, 20, 40].map((x): Shape => ({ d: line([x, SLOT_Y - 84], [x, SLOT_Y - 74]), line: 4 })),
]

const gameDownload: Icon = {
  name: 'game-download',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 280], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, m: hit(IN_SLOT, [0, 7], 0.6), shapes: [] },
    // drawn before the console so it sinks behind its top edge into the slot
    { parent: 'face', p: [[DROP, ABOVE, IN], [IN_SLOT, [0, 0], 0], [RISE, [0, 0], SOFT], [RISE + RISE_LEN, ABOVE]], shapes: cartridge() },
    {
      parent: 'face',
      shapes: [
        { d: rect(-160, SLOT_Y, 320, 160, 26), fill: 'deep', depth: 1 },
        { d: rect(-86, SLOT_Y + 12, 172, 14, 7), fill: 'ink', line: false },
        { d: pill(BAR.x, BAR.y, BAR.w, BAR.h), fill: 'white', depth: 0.3 },
        { d: LOADING, fill: 'ok', depth: 0.3 },
        { d: line([-112, 40], [-40, 40]), line: 4 },
      ],
    },
    { parent: 'face', a: CHECK, p: CHECK, m: popIn(DONE, CLEAR), shapes: checkBadge(CHECK, 20, 0.5) },
    glow('root', [180, -150], 22, popIn(DONE + 2, CLEAR - 6)),
    glow('root', [-200, -40], 15, popIn(DONE + 8, CLEAR)),
  ],
}

export default gameDownload
