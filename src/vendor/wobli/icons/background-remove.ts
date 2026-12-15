// Background Remove
import { ellipse, pill, poly, rect, spark } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A portrait lies on the table: a figure in front of a sky, a sun and hills. A scan line drops in at the top of the picture
// and sweeps down it; the scene peels away behind the line to a checkerboard, and only the figure is left standing. A
// sparkle marks the cut-out. After the hold the line sweeps back up the way it came and paints the scene back in.
const PIC = { x: -118, y: -92, w: 236, h: 164 }
const PIC_PATH = rect(PIC.x, PIC.y, PIC.w, PIC.h, 10)
const BOTTOM = PIC.y + PIC.h
const CELL = 26
const HILLS = poly([[PIC.x, BOTTOM], [PIC.x, 30], [-60, -2], [-10, 24], [52, -6], [PIC.x + PIC.w, 26], [PIC.x + PIC.w, BOTTOM]], [10, 0, 14, 12, 14, 0, 10])
const SUN: Vec = [-62, -48]
const HEAD: Vec = [34, -22]

const SCAN = 14 // the line pops in at the top
const SWEEP = SCAN + 10 // it sets off down the picture
const LEN = 40
const CUT = SWEEP + LEN // the scene is gone, the line pops away
const BACK = 132 // the line pops back at the bottom and sweeps up
const BACK_LEN = 30
const GONE = BACK + BACK_LEN // the line pops away again

// the wipe moves down the picture: the scene is drawn only inside it, the scan line rides its top edge
const WIPE = outAndBack<Vec>([0, 0], [0, PIC.h], SWEEP, LEN, BACK, BACK_LEN)

// the checkerboard under the scene: every other cell grey
const COLS = Math.ceil(PIC.w / CELL)
const ROWS = Math.ceil(PIC.h / CELL)
const CHECKER: ReadonlyArray<Shape> = Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)] as const).flatMap(
  ([c, r]): ReadonlyArray<Shape> => ((c + r) % 2 ? [] : [{ d: rect(PIC.x + c * CELL, PIC.y + r * CELL, CELL, CELL), fill: 'grey', line: false }]),
)

const backgroundRemove: Icon = {
  name: 'background-remove',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [104, 104], shapes: [] },
    {
      id: 'photo',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-140, -114, 280, 230, 18), fill: 'white', depth: 1 },
        { d: PIC_PATH, fill: 'white', depth: 0.25 },
      ],
    },
    { id: 'pic', parent: 'photo', shapes: [{ d: PIC_PATH, line: false }] },
    { parent: 'photo', clip: 'pic', shapes: CHECKER },
    // the window the scene shows through, sliding down and off the picture
    { id: 'wipe', parent: 'photo', p: WIPE, shapes: [{ d: rect(PIC.x - 20, PIC.y, PIC.w + 40, PIC.h + 20), line: false }] },
    {
      parent: 'photo',
      clip: 'wipe',
      shapes: [
        { d: PIC_PATH, fill: 'tint', line: false },
        { d: ellipse(SUN[0], SUN[1], 20), fill: 'gold' },
        { d: HILLS, fill: 'deep' },
      ],
    },
    // the figure: shoulders and head, kept whole
    {
      parent: 'photo',
      clip: 'pic',
      shapes: [
        { d: poly([[HEAD[0] - 50, BOTTOM + 6], [HEAD[0] - 46, HEAD[1] + 50], [HEAD[0] + 46, HEAD[1] + 50], [HEAD[0] + 50, BOTTOM + 6]], [0, 26, 26, 0]), fill: 'main', depth: 0.3 },
        { d: ellipse(HEAD[0], HEAD[1], 27), fill: 'main', depth: 0.3 },
      ],
    },
    { parent: 'photo', shapes: [{ d: PIC_PATH }] }, // the picture's edge, drawn again over the paint
    // the scan line rides the top of the wipe, a spark at its head
    {
      parent: 'photo',
      a: [PIC.x + PIC.w / 2, PIC.y],
      p: [PIC.x + PIC.w / 2, PIC.y],
      m: { p: WIPE },
      s: [...popScale(SCAN, CUT + 4), ...popScale(BACK - 14, GONE)],
      shapes: [
        { d: pill(PIC.x - 14, PIC.y - 7, PIC.w + 28, 14), fill: 'gold', depth: 0.4 },
        { d: spark(PIC.x + PIC.w + 14, PIC.y, 20), fill: 'white', depth: 0.3 },
      ],
    },
    glow('root', [150, -150], 24, popIn(CUT + 2, BACK - 10)),
    glow('root', [-170, 60], 15, popIn(CUT + 8, BACK - 6)),
  ],
}

export default backgroundRemove
