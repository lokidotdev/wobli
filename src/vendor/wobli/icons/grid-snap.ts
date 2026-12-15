// Grid Snap
import { line, poly, rect } from '../engine.ts'
import { SOFT, spring, springTurn } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, facePoint, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A layout grid with one empty slot. The pointer takes the loose card, drags it over and lets go just off the slot; the
// column guides flash and the card snaps home on the spring, turning square. After the hold the pointer comes back, picks
// the card up and carries it out to where it started.
const COLS = [-100, 0, 100] // each column's centre x
const COL_W = 88
const SLOT: Vec = [COLS[1], -52] // the empty slot's centre
const CARD = { w: 80, h: 104 }

const START: Vec = [150, -150] // where the loose card rests, off the grid, up and right
const NEAR: Vec = [16, -12] // where the drag lets go, just off the slot

const GRAB = 8 // the pointer arrives on the card
const DRAG = 16 // and drags it over
const DROP = 44 // lets go: the guides flash, the card snaps home
const PICK = 112 // the pointer is back: it carries the card out
const CARRY = 24

// the card's offset from its slot, in the untilted root so the pointer can ride it upright
const at = ([x, y]: Vec): Vec => facePoint(x, y)
const CARRY_P: Track<Vec> = [
  [DRAG, at(START), SOFT],
  [DROP, at(NEAR), 0],
  ...spring([0, 0], DROP + 2, 0.6, at(NEAR)),
  [PICK, [0, 0], SOFT],
  [PICK + CARRY, at(START)],
]
const TURN: Track<number> = [[DRAG, 10, SOFT], [DROP, 4, 0], ...springTurn(0, DROP + 2, 0.6, 4), [PICK, 0, SOFT], [PICK + CARRY, 10]]

const pointer = (inAt: number, outAt: number): Layer => ({
  parent: 'carry',
  p: facePoint(SLOT[0] + 18, SLOT[1] + 30),
  s: popScale(inAt, outAt),
  shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
})

// the grid's other blocks, already placed
const PLACED: ReadonlyArray<Shape> = [
  { d: rect(COLS[0] - 40, -104, 80, 104, 14), fill: 'deep', depth: 0.5 },
  { d: rect(COLS[0] - 40, 12, 80, 88, 14), fill: 'grey', depth: 0.5 },
  { d: rect(COLS[1] - 40, 12, 80, 88, 14), fill: 'grey', depth: 0.5 },
  { d: rect(COLS[2] - 40, -104, 80, 204, 14), fill: 'gold', depth: 0.5 },
]

const gridSnap: Icon = {
  name: 'grid-snap',
  frames: 180,
  still: 92,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [248, 282], s: [92, 92], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-166, -140, 332, 264, 24), fill: 'white', depth: 1 },
        ...COLS.map((x): Shape => ({ d: rect(x - COL_W / 2, -120, COL_W, 228, 12), fill: 'tint', depth: 0.15 })),
        ...PLACED,
      ],
    },
    // the column guides flash as the card is let go
    {
      parent: 'face',
      a: SLOT,
      p: SLOT,
      s: popScale(DROP, DROP + 16),
      shapes: [-1, 1].map((sx): Shape => ({ d: line([SLOT[0] + sx * COL_W / 2, -134], [SLOT[0] + sx * COL_W / 2, 118]), line: 5 })),
    },
    // the card, carried in the root and drawn on the face
    { id: 'carry', parent: 'root', p: CARRY_P, shapes: [] },
    {
      parent: 'carry',
      tilt: FACE,
      a: SLOT,
      p: at(SLOT),
      r: TURN,
      shapes: [
        { d: rect(SLOT[0] - CARD.w / 2, SLOT[1] - CARD.h / 2, CARD.w, CARD.h, 14), fill: 'main', depth: 0.8 },
        { d: poly([[SLOT[0] - 26, SLOT[1] + 30], [SLOT[0] - 6, SLOT[1] + 4], [SLOT[0] + 6, SLOT[1] + 18], [SLOT[0] + 26, SLOT[1] + 30]], [3, 5, 5, 3]), fill: 'white', depth: 0.2 },
        { d: line([SLOT[0] - 24, SLOT[1] - 30], [SLOT[0] + 14, SLOT[1] - 30]), line: 6, round: true },
      ],
    },
    pointer(GRAB - 4, DROP + 2),
    pointer(PICK - 14, PICK + CARRY + 2),
    glow('root', [-200, -170], 20, popIn(DROP + 14, PICK - 16)),
    glow('root', [60, -230], 14, popIn(DROP + 20, PICK - 10)),
  ],
}

export default gridSnap
