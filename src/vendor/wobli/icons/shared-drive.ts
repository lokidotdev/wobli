// Shared Drive
import { ellipse, pill, poly, rect } from '../engine.ts'
import { OUT, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, sheet } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A shared folder sits between three people. A file grows out of the left person, arcs over and drops into the folder,
// which takes the hit. On that beat two copies rise out of the folder, one a few frames behind the other, and fly to the
// right and top people, shrinking into them as each one takes the delivery. Then a long hold on the folder and its people.
const FOLDER_BACK = poly([[-112, -86], [-48, -86], [-28, -64], [112, -64], [112, 80], [-112, 80]], [16, 7, 7, 16, 16, 16])
const AVATAR_R = 40
const PEOPLE: ReadonlyArray<{ at: Vec; fill: Shape['fill'] }> = [
  { at: [-200, -6], fill: 'deep' },
  { at: [200, -6], fill: 'deep' },
  { at: [0, -196], fill: 'deep' },
]
const SEND = 8 // the file grows out of the left person
const DROP = 44 // it lands in the folder
const DELIVER = 86 // the first copy reaches its person
const LAG = 6 // the second copy follows
const IN_FOLDER: Vec = [0, 10]

// a person: slab disc, raised white head and shoulders
const person = (fill: Shape['fill']): ReadonlyArray<Shape> => {
  const r = AVATAR_R
  return [
    { d: ellipse(0, 0, r), fill, depth: 1 },
    { d: ellipse(0, -r * 0.24, r * 0.3), fill: 'white', depth: 0.3 },
    { d: `M${-r * 0.56} ${r * 0.62}A${r * 0.56} ${r * 0.46} 0 0 1 ${r * 0.56} ${r * 0.62}Z`, fill: 'white', depth: 0.3 },
  ]
}

const FILE = (): ReadonlyArray<Shape> => sheet(76, 98, 'gold', 'doc')

// the upload: from the left person up over the folder's lip and down inside it, cut once it is hidden by the front
const upload: Layer = {
  parent: 'face',
  ip: SEND,
  op: DROP + 2,
  p: [
    [SEND, PEOPLE[0].at, SNAP, [[60, -270], [0, -280]]],
    [DROP, IN_FOLDER],
  ],
  s: [[SEND, [0, 0], SNAP], [SEND + 14, [100, 100]]],
  shapes: FILE(),
}

// a copy: rises out of the folder on the drop and flies to a person, shrinking into them
const copy = (to: Vec, lag: number): Layer => ({
  parent: 'face',
  ip: DROP + lag,
  op: DELIVER + lag + 2,
  p: [
    [DROP + lag, IN_FOLDER, OUT, [[0, -260], [0, -60]]],
    [DELIVER + lag, to],
  ],
  s: [[DELIVER + lag - 14, [100, 100], SNAP], [DELIVER + lag, [0, 0]]],
  shapes: FILE(),
})

const sharedDrive: Icon = {
  name: 'shared-drive',
  frames: 180,
  still: 112,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 304], s: [98, 98], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the people, each taking a small knock as its file arrives or leaves
    ...PEOPLE.map(({ at, fill }, i): Layer => ({
      parent: 'face',
      p: at,
      m: i === 0 ? hit(SEND + 2, [0, 8], 0.5) : hit(DELIVER + (i === 2 ? LAG : 0), [0, 10], 0.5),
      shapes: person(fill),
    })),
    { id: 'folder', parent: 'face', m: hit(DROP, [0, 12], 0.6), shapes: [{ d: FOLDER_BACK, fill: 'main', depth: 1 }] },
    upload,
    copy(PEOPLE[1].at, 0),
    copy(PEOPLE[2].at, LAG),
    {
      parent: 'folder',
      shapes: [
        { d: rect(-112, -34, 224, 114, 16), fill: 'main', depth: 1 },
        { d: pill(-40, -6, 80, 24), fill: 'white', depth: 0.3 },
      ],
    },
    glow('root', [-176, -200], 20, popIn(DELIVER + LAG + 4, 150)),
    glow('root', [186, 96], 15, popIn(DELIVER + LAG + 10, 156)),
  ],
}

export default sharedDrive
