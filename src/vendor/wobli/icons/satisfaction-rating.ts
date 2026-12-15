// Satisfaction Rating
import { ellipse, line, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A rating card with five faces from sad to happy. A selection ring slides along from the middle face to the happiest one;
// that face swells, turns gold and its smile widens, and a heart pops up above it with a sparkle. After the hold the heart goes,
// the face settles back and the ring slides home to the middle.
const FACES = 5
const GAP = 66
const FACE_X = (i: number) => (i - (FACES - 1) / 2) * GAP
const FACE_Y = -10
const R = 29
const START = 2 // the ring rests on the middle face
const PICK = 4 // and slides to the happiest
const SLIDE = 12
const SLIDE_LEN = 22
const CHOSEN = SLIDE + SLIDE_LEN // the face swells and turns gold
const HEART = CHOSEN + 8
const HOME = 136 // the heart goes, the face settles, the ring slides home

// a mouth from sad (-1) to happy (1): one quadratic curve whose middle dips or lifts
const mouth = (cx: number, cy: number, mood: number, w = 14): string => `M${cx - w} ${cy + 9}Q${cx} ${cy + 9 + mood * 14} ${cx + w} ${cy + 9}`
const MOODS = [-1, -0.5, 0, 0.5, 1]

const face = (i: number, fill: Shape['fill']): ReadonlyArray<Shape> => {
  const [cx, cy] = [FACE_X(i), FACE_Y]
  return [
    { d: ellipse(cx, cy, R), fill, depth: 0.5 },
    { d: ellipse(cx - 10, cy - 7, 4), fill: 'ink', line: false },
    { d: ellipse(cx + 10, cy - 7, 4), fill: 'ink', line: false },
    { d: mouth(cx, cy, MOODS[i]), line: 4, round: true },
  ]
}

const RING: Track<Vec> = [[SLIDE, [FACE_X(START), 0], SNAP], [SLIDE + SLIDE_LEN, [FACE_X(PICK), 0], 0], [HOME, [FACE_X(PICK), 0], SNAP], [HOME + SLIDE_LEN + 6, [FACE_X(START), 0]]]
const HEART_AT: Vec = [FACE_X(PICK), FACE_Y - 66]
const heartPath = ([x, y]: Vec) => `M${x} ${y + 18}C${x - 28} ${y} ${x - 24} ${y - 21} ${x} ${y - 10}C${x + 24} ${y - 21} ${x + 28} ${y} ${x} ${y + 18}Z`

const chosen: Layer = {
  parent: 'card',
  a: [FACE_X(PICK), FACE_Y],
  p: [FACE_X(PICK), FACE_Y],
  m: popIn(CHOSEN, HOME),
  shapes: [
    { d: ellipse(FACE_X(PICK), FACE_Y, R + 4), fill: 'gold', depth: 0.7 },
    { d: ellipse(FACE_X(PICK) - 11, FACE_Y - 8, 4.5), fill: 'ink', line: false },
    { d: ellipse(FACE_X(PICK) + 11, FACE_Y - 8, 4.5), fill: 'ink', line: false },
    { d: mouth(FACE_X(PICK), FACE_Y, 1.3, 16), line: 5, round: true },
  ],
}

const satisfactionRating: Icon = {
  name: 'satisfaction-rating',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [94, 94], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-182, -128, 364, 236, 28), fill: 'white', depth: 1 },
        { d: line([-80, -96], [80, -96]), line: 7, round: true },
        { d: line([-50, 70], [50, 70]), line: 4 },
      ],
    },
    // the selection ring sits behind the faces, so they stand inside it
    { parent: 'card', p: RING, shapes: [{ d: ellipse(0, FACE_Y, R + 13), fill: 'main', depth: 0.3 }] },
    ...Array.from({ length: FACES }, (_, i): Layer => ({ parent: 'card', shapes: face(i, 'paper') })),
    chosen,
    { parent: 'card', a: [HEART_AT[0], HEART_AT[1] + 18], p: [HEART_AT[0], HEART_AT[1] + 18], m: [...popIn(HEART, HOME - 4), { p: outAndBack<Vec>([0, 16], [0, 0], HEART, 14, HOME - 14, 10) }], shapes: [{ d: heartPath(HEART_AT), fill: 'hot', depth: 0.6 }] },
    glow('root', [180, -150], 22, popIn(HEART + 4, HOME - 8)),
    glow('root', [-200, -80], 15, popIn(HEART + 10, HOME - 2)),
  ],
}

export default satisfactionRating
