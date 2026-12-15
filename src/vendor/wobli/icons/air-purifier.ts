// Air Purifier
import { arc, ellipse, line, rect, ring } from '../engine.ts'
import { SOFT, glint } from '../motions.ts'
import { EXT, FACE, LINE, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// An air purifier stands with dust drifting round it and its air light showing orange. The specks are pulled in to the
// grille on top one after another, shrinking away as they reach it; the light turns green and clean air ripples out over
// the top with a sparkle. After the hold the specks drift back in and the light goes orange again.
const BODY = { x: -82, y: -170, w: 164, h: 330 }
const INTAKE: Vec = [0, -150] // the top grille's centre, on the face
const LIGHT: Vec = [0, -40]
// each speck's start, in the untilted root's space, and its size
const SPECKS: ReadonlyArray<readonly [Vec, number]> = [
  [[-170, -150], 16],
  [[160, -190], 13],
  [[-196, -40], 12],
  [[186, -70], 16],
  [[-130, -230], 11],
  [[124, 10], 12],
]

const PULL = 12 // the first speck is pulled in
const GAP = 7
const LEN = 30
const CLEAN = PULL + GAP * (SPECKS.length - 1) + LEN // the last one is gone, the light turns green
const DIRTY = 140 // the light goes orange again
const BACK = 146 // the specks drift back in

const speck = ([from, r]: readonly [Vec, number], i: number): Layer => {
  const t = PULL + i * GAP
  const top = facePoint(...INTAKE)
  const to: Vec = [top[0] - from[0], top[1] - from[1]]
  // pulled in on SOFT, gone, then set back at its start while it is small
  const p: Track<Vec> = [[t, [0, 0], SOFT], [t + LEN, to, 0], [BACK - 1, to, 0], [BACK, [0, 0]]]
  const s: Track<Vec> = [...outAndBack<Vec>([100, 100], [0, 0], t + LEN - 10, 10, BACK + i * 3, 12)]
  return { parent: 'root', a: from, p: from, m: { p }, s, shapes: [{ d: ellipse(from[0], from[1], r), fill: i % 2 ? 'grey' : 'hot', depth: 0.4 }] }
}

// clean air rippling up over the top: one arc each, swelling on the glint keys
const TOP = facePoint(INTAKE[0], INTAKE[1] - 10)
const puff = (r: number, start: number): Layer => ({ parent: 'root', a: TOP, p: TOP, m: glint(start, 100), shapes: [{ d: arc(TOP[0], TOP[1], r, -140, -40), round: true }] })

const airPurifier: Icon = {
  name: 'air-purifier',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 272], s: [92, 92], shapes: [] },
    {
      id: 'body',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(BODY.x, BODY.y, BODY.w, BODY.h, 46), fill: 'white', depth: 1 },
        { d: rect(BODY.x + 16, BODY.y + 6, BODY.w - 32, 40, 14), fill: 'grey', depth: 0.3 },
        ...[-40, -14, 12, 38].map((x): Shape => ({ d: line([x, BODY.y + 14], [x, BODY.y + 38]), line: 4 })),
        ...[60, 86, 112].map((y): Shape => ({ d: line([BODY.x + 30, y], [BODY.x + BODY.w - 30, y]), line: 4, round: true })),
        { d: ring(LIGHT[0], LIGHT[1], 40, 26), fill: 'hot', depth: 0.3 },
        { d: rect(BODY.x, BODY.y + BODY.h - 34, BODY.w, 34, 16), fill: 'deep', depth: 0.3 },
      ],
    },
    // the light ring turns green over the orange one
    { parent: 'body', a: LIGHT, p: LIGHT, s: popScale(CLEAN, DIRTY), shapes: [{ d: ring(LIGHT[0], LIGHT[1], 40, 26), fill: 'ok', depth: 0.35 }] },
    { parent: 'body', shapes: [{ d: ellipse(LIGHT[0], LIGHT[1], 14), fill: 'deep', depth: 0.3 }] },
    ...SPECKS.map(speck),
    ...[70, 104].map((r, i) => puff(r, CLEAN + 2 + i * 8)),
    glow('root', [150, -200], 24, popIn(CLEAN + 4, DIRTY - 10)),
    glow('root', [-180, 120], 15, popIn(CLEAN + 10, DIRTY - 6)),
  ],
}

export default airPurifier
