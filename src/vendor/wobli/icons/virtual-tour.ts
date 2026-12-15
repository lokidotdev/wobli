// Virtual Tour
import { ellipse, pill, poly, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A house with its front wall cut away shows four rooms. A viewfinder frames the living room, then glides room to room, bedroom,
// bathroom, kitchen, and each room's piece swells as the frame lands on it; a sparkle answers the last. After the hold the frame
// glides home to the living room.
const ROOM = { w: 118, h: 92 }
const ROOMS: ReadonlyArray<Vec> = [[-122, -40], [4, -40], [-122, 60], [4, 60]] // top left corner of each room
const MID = ([x, y]: Vec): Vec => [x + ROOM.w / 2, y + ROOM.h / 2]
const ORDER = [0, 1, 3, 2] // the tour: living room, bedroom, bathroom, kitchen
const GLIDE = 20 // frames from one room to the next
const STOPS = [10, 34, 58] // the frame leaves for the next room
const ARRIVE = STOPS.map((t) => t + GLIDE)
const HOME = 140 // the frame glides home

// the viewfinder: four solid corner brackets just inside a room's edges
const frame = (): ReadonlyArray<Shape> => {
  const [w, h, k, t] = [ROOM.w / 2 - 2, ROOM.h / 2 - 2, 26, 11]
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([sx, sy]): Shape => ({
    d: poly([[sx * w, sy * h], [sx * (w - k), sy * h], [sx * (w - k), sy * (h - t)], [sx * (w - t), sy * (h - t)], [sx * (w - t), sy * (h - k)], [sx * w, sy * (h - k)]], 2),
    fill: 'hot',
    depth: 0.5,
  }))
}
const at = (room: number): Vec => MID(ROOMS[room])
const FRAME_P: Track<Vec> = [
  ...STOPS.flatMap((t, i): ReadonlyArray<Key<Vec>> => [[t, at(ORDER[i]), SNAP], [t + GLIDE, at(ORDER[i + 1]), 0]]),
  [HOME, at(ORDER[ORDER.length - 1]), SNAP],
  [HOME + GLIDE + 6, at(ORDER[0])],
]

// what stands in each room, drawn about the room's middle
const PIECES: ReadonlyArray<(c: Vec) => ReadonlyArray<Shape>> = [
  ([x, y]) => [
    { d: rect(x - 40, y - 10, 80, 28, 8), fill: 'main', depth: 0.6 },
    { d: rect(x - 40, y - 28, 80, 22, 8), fill: 'main', depth: 0.4 },
  ],
  ([x, y]) => [
    { d: rect(x - 42, y - 6, 84, 30, 6), fill: 'deep', depth: 0.6 },
    { d: rect(x - 42, y - 24, 30, 20, 6), fill: 'white', depth: 0.4 },
  ],
  ([x, y]) => [
    { d: rect(x - 44, y - 26, 40, 54, 6), fill: 'grey', depth: 0.6 },
    { d: rect(x + 4, y - 2, 40, 30, 6), fill: 'white', depth: 0.6 },
    ...[-12, 0].map((dx): Shape => ({ d: ellipse(x + 24 + dx * 1.2 - 6, y + 6, 5), fill: 'ink', line: false })),
  ],
  ([x, y]) => [
    { d: poly([[x - 44, y - 4], [x + 44, y - 4], [x + 36, y + 24], [x - 36, y + 24]], [4, 4, 12, 12]), fill: 'white', depth: 0.6 },
    { d: pill(x + 26, y - 30, 10, 28), fill: 'gold', depth: 0.3 },
  ],
]
const piece = (room: number): Layer => {
  const c = MID(ROOMS[room])
  const stop = ORDER.indexOf(room)
  return {
    parent: 'house',
    a: [c[0], c[1] + 24],
    p: [c[0], c[1] + 24],
    s: stop ? outAndBack<Vec>([100, 100], [116, 116], ARRIVE[stop - 1], 6, ARRIVE[stop - 1] + 6, 14) : [100, 100],
    shapes: PIECES[room](c),
  }
}

const virtualTour: Icon = {
  name: 'virtual-tour',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 290], s: [100, 100], shapes: [] },
    {
      id: 'house',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: poly([[-160, -46], [0, -170], [160, -46]], [6, 10, 6]), fill: 'main', depth: 1 },
        { d: rect(-136, -54, 272, 214, 12), fill: 'white', depth: 1 },
        ...ROOMS.map(([x, y]): Shape => ({ d: rect(x, y, ROOM.w, ROOM.h, 8), fill: 'paper', depth: 0.2 })),
        { d: pill(-170, 156, 340, 18), fill: 'grey', depth: 0.5 },
      ],
    },
    ...[0, 1, 2, 3].map(piece),
    { parent: 'house', p: FRAME_P, shapes: frame() },
    glow('root', [170, -200], 22, popIn(ARRIVE[2] + 2, HOME - 8)),
    glow('root', [-200, -90], 15, popIn(ARRIVE[2] + 8, HOME - 2)),
  ],
}

export default virtualTour
