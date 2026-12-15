// Playlist Add
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A song card hovers over a playlist of three tracks. Its plus button sinks under a tap, then the card slides down into the
// top slot while the tracks below step down one by one to make room; the plus morphs into a check as it lands and a sparkle
// marks it. After the hold the check turns back into a plus, the card slides out the way it came and the tracks close up.
const PANEL = { x: -150, y: -160, w: 300, h: 320 }
const ROW = { x: -128, w: 256, h: 46 }
const GAP = 68
const SLOT = (i: number) => -110 + i * GAP // a row's top edge in slot i
const HOVER: Vec = [44, -150] // where the new card waits, from the top slot
const BTN: Vec = [ROW.x + ROW.w - 30, SLOT(0) + ROW.h / 2]

const TAP = 10 // the plus sinks under the tap
const DROP = 22 // the card sets off for the top slot
const LEN = 26
const LAND = DROP + LEN // it lands, the plus turns to a check
const TICK = 8
const UNTICK = 128 // the check turns back
const LIFT = UNTICK + TICK + 4 // the card slides back out
const LIFT_LEN = 24
const STEP = 5 // the tracks below follow one after another

// a plus and a check as two strokes each, so one morphs into the other
const PLUS = (x: number, y: number) => `M${x - 10} ${y}L${x + 10} ${y}M${x} ${y - 10}L${x} ${y + 10}`
const TICKED = (x: number, y: number) => `M${x - 10} ${y + 1}L${x - 3} ${y + 8}M${x - 3} ${y + 8}L${x + 10} ${y - 7}`

const row = (y: number, art: Shape['fill'], end: number): ReadonlyArray<Shape> => [
  { d: rect(ROW.x, y, ROW.w, ROW.h, 14), fill: 'white', depth: 0.4 },
  { d: rect(ROW.x + 8, y + 8, 32, 32, 8), fill: art, depth: 0.2 },
  { d: line([ROW.x + 54, y + 18], [ROW.x + end, y + 18]), round: true },
  { d: line([ROW.x + 54, y + 32], [ROW.x + end - 50, y + 32]), line: 4, round: true },
]

// the tracks already in the list step down a slot, bottom one first, and back up on the mirror
const track = (i: number): Layer => ({
  parent: 'panel',
  p: outAndBack<Vec>([0, 0], [0, GAP], DROP + (2 - i) * STEP, LEN - 6, LIFT + 4 + i * STEP, LIFT_LEN - 6),
  shapes: row(SLOT(i), 'tint', [176, 150, 196][i]),
})

const playlistAdd: Icon = {
  name: 'playlist-add',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 276], s: [92, 92], shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 28), fill: 'deep', depth: 1 },
        { d: pill(PANEL.x + 22, PANEL.y + 20, 96, 14), fill: 'white', line: 4 },
      ],
    },
    ...[0, 1, 2].map(track),
    // the new song: waits above, slides into the top slot, slides back out
    {
      id: 'song',
      parent: 'panel',
      p: outAndBack<Vec>(HOVER, [0, 0], DROP, LEN, LIFT, LIFT_LEN),
      shapes: row(SLOT(0), 'main', 150),
    },
    // its button: sinks under the tap, the plus morphs into a check on landing and back before it leaves
    {
      parent: 'song',
      a: BTN,
      p: BTN,
      s: outAndBack<Vec>([100, 100], [84, 84], TAP, 6, TAP + 8, 6),
      shapes: [
        { d: ellipse(BTN[0], BTN[1], 19), fill: 'main', depth: 0.4 },
        { d: outAndBack(PLUS(...BTN), TICKED(...BTN), LAND - 2, TICK, UNTICK, TICK), line: 5 },
      ],
    },
    glow('root', [176, -156], 22, popIn(LAND + 2, UNTICK - 6)),
    glow('root', [-190, -170], 15, popIn(LAND + 8, UNTICK - 2)),
  ],
}

export default playlistAdd
