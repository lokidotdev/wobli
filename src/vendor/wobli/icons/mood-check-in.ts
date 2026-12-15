// Mood Check-In
import { arc, ellipse, line, pill, rect, ring } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A check-in card lies on the table with five faces in a row, from a deep frown to a wide smile. The selection ring steps
// along them one after another, runs on to the widest smile and steps back to the happy one; that face grows, turns
// gold and a check pops onto it. After the hold the face shrinks back and the ring steps home to the first face.
const FACES = [-152, -76, 0, 76, 152]
const Y = 22
const R = 28
const PICK = 3 // the face that is chosen

const STEP = 10 // frames between faces
const START = 8 // the ring leaves the first face
const ARRIVE = (i: number) => START + i * STEP + STEP
const SETTLE = ARRIVE(FACES.length - 1) + 6 // back from the last face to the chosen one
const CHOSEN = SETTLE + STEP
const LEAVE = 136 // the chosen face shrinks back
const HOME = LEAVE + 8 // the ring slides home
const HOME_LEN = 24

// the ring's path: along every face, back one, then home in one slide
const RING: Track<Vec> = [
  [START, [0, 0], SNAP],
  ...FACES.slice(1).map((x, i): Key<Vec> => [ARRIVE(i), [x - FACES[0], 0], i === FACES.length - 2 ? 0 : SNAP]),
  [SETTLE, [FACES[FACES.length - 1] - FACES[0], 0], SNAP],
  [CHOSEN, [FACES[PICK] - FACES[0], 0], 0],
  [HOME, [FACES[PICK] - FACES[0], 0], SNAP],
  [HOME + HOME_LEN, [0, 0]],
]

const mouth = (i: number, x: number): string =>
  [
    arc(x, Y + 26, 14, 215, 325),
    arc(x, Y + 28, 12, 238, 302),
    line([x - 11, Y + 12], [x + 11, Y + 12]),
    arc(x, Y + 2, 12, 35, 145),
    arc(x, Y, 15, 20, 160),
  ][i]

const features = (x: number, i: number): ReadonlyArray<Shape> => [
  ...[-10, 10].map((dx): Shape => ({ d: ellipse(x + dx, Y - 8, 4.5), fill: 'ink', line: false })),
  { d: mouth(i, x), round: true },
]

const chosen = (): Layer => {
  const c: Vec = [FACES[PICK], Y]
  return {
    id: 'chosen',
    parent: 'card',
    a: c,
    p: c,
    s: outAndBack<Vec>([100, 100], [118, 118], CHOSEN, 10, LEAVE, 10),
    shapes: [],
  }
}

const moodCheckIn: Icon = {
  name: 'mood-check-in',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 258], s: [104, 104], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-196, -112, 392, 216, 28), fill: 'white', depth: 1 },
        { d: pill(-170, -82, 150, 16), fill: 'deep', line: 4 },
        { d: pill(-170, -56, 96, 10), fill: 'grey', line: 3 },
      ],
    },
    // the selection ring, under the faces so it frames them
    { parent: 'card', p: RING, shapes: [{ d: ring(FACES[0], Y, R + 9, R + 2), fill: 'main', depth: 0.4 }] },
    ...FACES.filter((_, i) => i !== PICK).map((x, n): Layer => {
      const i = n < PICK ? n : n + 1
      return { parent: 'card', shapes: [{ d: ellipse(x, Y, R), fill: 'tint', depth: 0.5 }, ...features(x, i)] }
    }),
    // the chosen face grows, a gold face popping in over the pale one, and takes a check
    chosen(),
    { parent: 'chosen', shapes: [{ d: ellipse(FACES[PICK], Y, R), fill: 'tint', depth: 0.5 }] },
    { parent: 'chosen', a: [FACES[PICK], Y], p: [FACES[PICK], Y], s: popScale(CHOSEN, LEAVE - 4), shapes: [{ d: ellipse(FACES[PICK], Y, R), fill: 'gold', depth: 0.5 }] },
    { parent: 'chosen', shapes: features(FACES[PICK], PICK) },
    {
      parent: 'chosen',
      a: [FACES[PICK] + 24, Y - 26],
      p: [FACES[PICK] + 24, Y - 26],
      s: popScale(CHOSEN + 6, LEAVE - 10),
      shapes: checkBadge([FACES[PICK] + 24, Y - 26], 15, 0.4),
    },
    glow('root', [170, -150], 24, popIn(CHOSEN + 8, LEAVE - 12)),
    glow('root', [-200, 110], 15, popIn(CHOSEN + 14, LEAVE - 8)),
  ],
}

export default moodCheckIn
