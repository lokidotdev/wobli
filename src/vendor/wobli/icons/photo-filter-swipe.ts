// Photo Filter Swipe
import { ellipse, pill, poly, rect, ring } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A photo lies on the table above a row of filter swatches. The selection ring slides from the first swatch to the dusk
// one, and a divider sweeps across the picture from right to left behind it: the day scene gives way to the same scene at
// dusk, sky, sun and hills changing colour as the line passes. After the hold the ring slides back and the line sweeps the
// day back in the way it came.
const PIC = { x: -122, y: -112, w: 244, h: 150 }
const PIC_PATH = rect(PIC.x, PIC.y, PIC.w, PIC.h, 10)
const BOTTOM = PIC.y + PIC.h
const HILLS = poly([[PIC.x, BOTTOM], [PIC.x, 2], [-56, -32], [-4, -6], [60, -38], [PIC.x + PIC.w, -4], [PIC.x + PIC.w, BOTTOM]], [10, 0, 14, 12, 14, 0, 10])
const SUN: Vec = [56, -76]
const SWATCH_Y = 88
const SWATCH_X = [-64, 0, 64]
const SWATCH_R = 20

const PICK = 8 // the ring slides to the dusk swatch
const PICK_LEN = 18
const SWIPE = PICK + 10 // the divider sets off from the right edge
const LEN = 40
const DONE = SWIPE + LEN
const UNPICK = 130 // the ring slides home
const UNSWIPE = UNPICK + 8 // and the divider sweeps the day back
const BACK = 34

// the day scene shows through a window that slides left off the picture; the divider rides its right edge
const WIPE = outAndBack<Vec>([0, 0], [-PIC.w, 0], SWIPE, LEN, UNSWIPE, BACK)

// one scene in three colours, so day and dusk are the same drawing
const scene = (sky: Shape['fill'], sun: Shape['fill'], hills: Shape['fill']): ReadonlyArray<Shape> => [
  { d: PIC_PATH, fill: sky, line: false },
  { d: ellipse(SUN[0], SUN[1], 20), fill: sun },
  { d: HILLS, fill: hills },
]

const swatch = (x: number, i: number): Layer => ({
  parent: 'photo',
  shapes: [
    { d: ellipse(x, SWATCH_Y, SWATCH_R), fill: (['tint', 'deep', 'main'] as const)[i], depth: 0.4 },
    { d: ellipse(x + 6, SWATCH_Y - 6, 6), fill: (['gold', 'white', 'gold'] as const)[i], line: 3 },
  ],
})

const photoFilterSwipe: Icon = {
  name: 'photo-filter-swipe',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 258], s: [102, 102], shapes: [] },
    {
      id: 'photo',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-146, -136, 292, 268, 20), fill: 'white', depth: 1 },
        { d: PIC_PATH, fill: 'white', depth: 0.25 },
      ],
    },
    { id: 'pic', parent: 'photo', shapes: [{ d: PIC_PATH, line: false }] },
    { parent: 'photo', clip: 'pic', shapes: scene('deep', 'white', 'main') },
    { id: 'wipe', parent: 'photo', p: WIPE, shapes: [{ d: rect(PIC.x, PIC.y - 10, PIC.w, PIC.h + 20), line: false }] },
    { parent: 'photo', clip: 'wipe', shapes: scene('tint', 'gold', 'ok') },
    { parent: 'photo', shapes: [{ d: PIC_PATH }] }, // the picture's edge, drawn again over the paint
    // the divider and its grip ride the window's right edge
    {
      parent: 'photo',
      p: WIPE,
      shapes: [
        { d: rect(PIC.x + PIC.w - 5, PIC.y - 8, 10, PIC.h + 16, 4), fill: 'white', depth: 0.4 },
        { d: ellipse(PIC.x + PIC.w, PIC.y + PIC.h / 2, 18), fill: 'white', depth: 0.6 },
        { d: pill(PIC.x + PIC.w - 9, PIC.y + PIC.h / 2 - 3, 18, 6), fill: 'ink', line: false },
      ],
    },
    ...SWATCH_X.map(swatch),
    // the selection ring: slides from the day swatch to dusk and back
    {
      parent: 'photo',
      p: [[PICK, [0, 0], SNAP], [PICK + PICK_LEN, [SWATCH_X[1] - SWATCH_X[0], 0], 0], [UNPICK, [SWATCH_X[1] - SWATCH_X[0], 0], SNAP], [UNPICK + PICK_LEN, [0, 0]]],
      shapes: [{ d: ring(SWATCH_X[0], SWATCH_Y, SWATCH_R + 13, SWATCH_R + 5), fill: 'gold', depth: 0.5 }],
    },
    glow('root', [160, -170], 24, popIn(DONE + 2, UNPICK - 10)),
    glow('root', [-186, -40], 15, popIn(DONE + 8, UNPICK - 6)),
  ],
}

export default photoFilterSwipe
