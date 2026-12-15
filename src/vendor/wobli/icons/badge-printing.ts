// Badge Printing
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, popIn } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A badge printer lies on the table at the event desk. Its button sinks under a tap, the printer hums, and a name badge
// slides out of the slot: photo, name, a scan code at the bottom, and a lanyard clip on top. After the hold the badge draws
// back into the printer, ready for the next guest.
const BODY = { x: -150, y: -150, w: 300, h: 210 }
const SLOT_Y = 40 // the slot along the printer's front
const BADGE = { w: 150, h: 196 }
const OUT = 200 // how far the badge slides out
const BTN: Vec = [100, -100]

const TAP = 8 // the button sinks
const PRINT = TAP + 10 // the badge starts out of the slot
const PRINT_LEN = 40
const TAKE = 134 // it draws back in
const TAKE_LEN = 24

const B = { x: -BADGE.w / 2, y: SLOT_Y - BADGE.h } // the badge's top left while it is inside
const QR: ReadonlyArray<Vec> = [[0, 0], [1, 0], [0, 1], [3, 0], [4, 1], [2, 2], [4, 3], [0, 3], [1, 4], [3, 4], [4, 4], [2, 1]]

const badgePrinting: Icon = {
  name: 'badge-printing',
  frames: 180,
  still: PRINT + PRINT_LEN + 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 214], s: [92, 92], shapes: [] },
    {
      id: 'printer',
      parent: 'root',
      tilt: FACE,
      m: [hit(TAP + 6, [0, 3], 0.4), hit(PRINT + 10, [0, 3], 0.4)],
      shapes: [
        { d: rect(BODY.x, BODY.y, BODY.w, BODY.h, 30), fill: 'deep', depth: 1 },
        { d: rect(BODY.x + 24, BODY.y + 24, 150, 60, 12), fill: 'tint', depth: 0.2 },
        { d: line([BODY.x + 44, BODY.y + 46], [BODY.x + 140, BODY.y + 46]), line: 5, round: true },
        { d: line([BODY.x + 44, BODY.y + 64], [BODY.x + 110, BODY.y + 64]), line: 4, round: true },
        { d: pill(-BADGE.w / 2 - 18, SLOT_Y - 9, BADGE.w + 36, 18), fill: 'ink', line: false },
      ],
    },
    {
      parent: 'printer',
      a: BTN,
      p: BTN,
      s: outAndBack<Vec>([100, 100], [84, 84], TAP, 5, TAP + 6, 5),
      shapes: [{ d: ellipse(BTN[0], BTN[1], 24), fill: 'ok', depth: 0.6 }],
    },
    // only what has come out of the slot shows
    { id: 'out', parent: 'printer', shapes: [{ d: rect(-BADGE.w, SLOT_Y, BADGE.w * 2, 400), line: false }] },
    {
      parent: 'printer',
      clip: 'out',
      p: outAndBack<Vec>([0, 0], [0, OUT], PRINT, PRINT_LEN, TAKE, TAKE_LEN),
      shapes: [
        { d: rect(B.x, B.y, BADGE.w, BADGE.h, 16), fill: 'white', depth: 0.3 },
        { d: rect(B.x, B.y + BADGE.h - 40, BADGE.w, 40, 0), fill: 'main', line: 4 },
        { d: pill(-24, B.y + 12, 48, 14), fill: 'grey', line: 4 },
        { d: rect(B.x + 16, B.y + 40, 50, 56, 10), fill: 'tint', line: 4 },
        { d: ellipse(B.x + 41, B.y + 60, 10), fill: 'white', line: 3 },
        { d: line([B.x + 80, B.y + 54], [B.x + BADGE.w - 16, B.y + 54]), line: 5, round: true },
        { d: line([B.x + 80, B.y + 76], [B.x + BADGE.w - 40, B.y + 76]), line: 4, round: true },
        ...QR.map(([cx, cy]): Shape => ({ d: rect(B.x + 16 + cx * 11, B.y + 108 + cy * 9, 9, 7, 1), fill: 'ink', line: false })),
      ],
    },
    // the slot's lip, over the badge's top edge
    { parent: 'printer', shapes: [{ d: pill(-BADGE.w / 2 - 18, SLOT_Y - 9, BADGE.w + 36, 9), fill: 'deep', line: false }] },
    glow('root', [190, -150], 22, popIn(PRINT + PRINT_LEN, TAKE - 10)),
    glow('root', [-206, 60], 15, popIn(PRINT + PRINT_LEN + 6, TAKE - 6)),
  ],
}

export default badgePrinting
