// Sign Language
import { arc, ellipse, pill, rect } from '../engine.ts'
import { EASY } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A video call: the speaker fills the main tile. An interpreter tile pops in over its corner, and the signer's hand moves
// through a run of signs: it shifts and turns from pose to pose, its fingers folding down and opening again, with little
// motion marks flashing beside it on each sign. After the run a sparkle lands; the tile then shrinks away.
const MAIN = { x: -216, y: -196, w: 330, h: 236 }
const INSET = { x: -10, y: -76, w: 212, h: 222 }
const INSET_MID: Vec = [INSET.x + INSET.w / 2, INSET.y + INSET.h / 2]
const HAND: Vec = [50, 70] // the palm's centre at rest

const IN_AT = 8
const OUT_AT = 146
const SIGN0 = 30
const SIGN_STEP = 14
// each sign: where the palm goes, how it turns, and which fingers fold
const SIGNS: ReadonlyArray<readonly [Vec, number, ReadonlyArray<number>]> = [
  [[0, 0], 0, []],
  [[16, -26], -18, [1, 2, 3]],
  [[-10, -14], 14, [0, 3]],
  [[18, 6], -8, [2, 3]],
  [[-6, -30], 20, [0, 1, 2, 3]],
  [[0, 0], 0, []],
]
const signAt = (k: number) => SIGN0 + k * SIGN_STEP
const DONE = signAt(SIGNS.length - 1)

const HAND_P: Track<Vec> = SIGNS.map(([v], k): Key<Vec> => [signAt(k), [HAND[0] + v[0], HAND[1] + v[1]], k < SIGNS.length - 1 ? EASY : 0])
const HAND_R: Track<number> = SIGNS.map(([, r], k): Key<number> => [signAt(k), r, k < SIGNS.length - 1 ? EASY : 0])

// a finger's height through the run: folded to a stub on the signs that fold it
const FINGERS = [-18, -6, 6, 18] // x of each finger on the palm
const fold = (i: number): Track<Vec> =>
  SIGNS.map(([, , folded], k): Key<Vec> => [signAt(k), folded.includes(i) ? [100, 34] : [100, 100], k < SIGNS.length - 1 ? EASY : 0])

const finger = (x: number, i: number): Layer => ({
  parent: 'hand',
  a: [x, -20],
  p: [x, -20],
  s: fold(i),
  shapes: [{ d: pill(x - 6, -62 + Math.abs(i - 1.5) * 6, 12, 44 - Math.abs(i - 1.5) * 6), fill: 'gold', depth: 0.5 }],
})

// two short marks that flash beside the hand each time it lands a sign
const MARKS: Track<Vec> = SIGNS.slice(1, -1).flatMap((_, k) => outAndBack<Vec>([0, 0], [100, 100], signAt(k + 1) - 2, 3, signAt(k + 1) + 3, 5))

const signLanguage: Icon = {
  name: 'sign-language',
  frames: 180,
  still: signAt(2),
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [266, 262], s: [82, 82], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        // the main tile and its speaker
        { d: rect(MAIN.x, MAIN.y, MAIN.w, MAIN.h, 26), fill: 'deep', depth: 1 },
        { d: ellipse(-90, -110, 40), fill: 'tint', depth: 0.3 },
        { d: rect(-160, -56, 140, 90, 40), fill: 'tint', depth: 0.3 },
      ],
    },
    // the interpreter's tile: pops in over the corner, the signer in it
    { id: 'inset', parent: 'face', a: INSET_MID, p: INSET_MID, s: popScale(IN_AT, OUT_AT), shapes: [] },
    {
      parent: 'inset',
      shapes: [
        { d: rect(INSET.x, INSET.y, INSET.w, INSET.h, 24), fill: 'white', depth: 1 },
        { d: ellipse(124, -20, 28), fill: 'main', depth: 0.3 },
        { d: rect(76, 16, 96, 120, 36), fill: 'main', depth: 0.3 },
      ],
    },
    { id: 'hand', parent: 'inset', p: HAND_P, r: HAND_R, s: [130, 130], shapes: [] },
    ...FINGERS.map(finger),
    {
      parent: 'hand',
      shapes: [
        { d: rect(-26, -24, 52, 50, 16), fill: 'gold', depth: 0.6 },
        { d: pill(-44, -6, 30, 14), fill: 'gold', depth: 0.5 },
      ] as ReadonlyArray<Shape>,
    },
    {
      parent: 'inset',
      a: [HAND[0] - 50, HAND[1] - 40],
      p: [HAND[0] - 50, HAND[1] - 40],
      s: MARKS,
      shapes: [
        { d: arc(HAND[0] - 20, HAND[1] - 10, 40, 200, 250), line: 6, round: true },
        { d: arc(HAND[0] - 20, HAND[1] - 10, 56, 205, 245), line: 6, round: true },
      ],
    },
    glow('root', [-226, 120], 18, popIn(DONE + 2, OUT_AT - 10)),
    glow('root', [216, -150], 14, popIn(DONE + 8, OUT_AT - 4)),
  ],
}

export default signLanguage
