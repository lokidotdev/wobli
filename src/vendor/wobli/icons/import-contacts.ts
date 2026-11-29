// Import Contacts
import { ellipse, pill } from '../engine.ts'
import { IN, POP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, glow, outAndBack, phoneBody, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A phone with an empty contact list. Avatars pop up beside it one after another and arc into the screen, each one landing as
// a new row of the list whose name writes out after it; the phone buzzes as each arrives. After a hold the rows clear, last
// first, and the list is empty again.
const ROWS = [-78, -8, 62]
const ROW_X = -40 // each row's avatar centre on the screen
const AVATARS: ReadonlyArray<{ from: Vec; fill: Shape['fill'] }> = [
  { from: [-178, -126], fill: 'main' },
  { from: [-200, -20], fill: 'hot' },
  { from: [-178, 86], fill: 'gold' },
]
const POP_UP = 8 // the first avatar pops up
const STEP = 20
const FLY = 18
const CLEAR = 130
const up = (i: number) => POP_UP + i * STEP
const land = (i: number) => up(i) + 12 + FLY
const clear = (i: number) => CLEAR + (ROWS.length - 1 - i) * 6

const avatar = ([x, y]: Vec, r: number, fill: Shape['fill']): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, r), fill, depth: 0.5 },
  { d: ellipse(x, y - r * 0.24, r * 0.3), fill: 'white', depth: 0.2 },
  { d: `M${x - r * 0.56} ${y + r * 0.62}A${r * 0.56} ${r * 0.46} 0 0 1 ${x + r * 0.56} ${y + r * 0.62}Z`, fill: 'white', depth: 0.2 },
]

// the flying avatar: pops up beside the phone, arcs into its row and shrinks to the row's size
const flyer = ({ from, fill }: (typeof AVATARS)[number], i: number): Layer => {
  const to: Vec = [ROW_X, ROWS[i]]
  const t = up(i) + 12
  return {
    parent: 'face',
    a: [0, 0],
    p: [[t, from, SOFT, [[30, -50], [-40, -20]]], [land(i), to]],
    s: [[up(i), [0, 0], POP], [up(i) + 8, [110, 110], POP], [t, [100, 100], IN], [land(i) + 1, [62, 62], 0], [land(i) + 2, [0, 0]]],
    shapes: avatar([0, 0], 34, fill),
  }
}

const row = (i: number): ReadonlyArray<Layer> => {
  const c: Vec = [ROW_X, ROWS[i]]
  return [
    // takes over from the flyer on the frame it lands, at the same size
    { parent: 'face', a: c, p: c, s: [[land(i), [0, 0], 0], [land(i) + 1, [100, 100], 0], [clear(i), [100, 100], POP], [clear(i) + 10, [110, 110], POP], [clear(i) + 30, [0, 0]]], shapes: avatar(c, 21, AVATARS[i].fill) },
    { parent: 'face', a: [ROW_X + 30, ROWS[i]], p: [ROW_X + 30, ROWS[i]], s: outAndBack<Vec>([0, 100], [100, 100], land(i) + 2, 12, clear(i), 12), shapes: [{ d: pill(ROW_X + 30, ROWS[i] - 7, 72 - i * 10, 14), fill: 'white', line: 4 }] },
  ]
}

const importContacts: Icon = {
  name: 'import-contacts',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [292, 262], s: [100, 100], shapes: [] },
    { id: 'phone', parent: 'root', m: AVATARS.map((_, i) => buzz(land(i), 2, 3)), shapes: [] },
    { id: 'face', parent: 'phone', tilt: FACE, shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }, { d: pill(-46, -118, 92, 14), fill: 'white', line: 4 }, { d: pill(-36, 116, 72, 8), fill: 'ink', line: false }] },
    ...AVATARS.flatMap((_, i) => row(i)),
    ...AVATARS.map(flyer),
    glow('root', [-200, -170], 20, popIn(land(2) + 6, CLEAR - 16)),
    glow('root', [130, -150], 14, popIn(land(2) + 12, CLEAR - 10)),
  ],
}

export default importContacts
