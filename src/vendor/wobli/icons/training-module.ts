// Training Module
import { ellipse, line, pill, poly, rect, rosette, star } from '../engine.ts'
import { EASY, IN, spring } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, facePoint, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A course panel with three lessons and an empty progress bar. Each lesson completes in turn, a green check popping in at its
// end as the bar steps forward a third. On the last the badge is thrown up out of the panel and springs onto its corner, and the
// panel takes the hit. After the hold the badge shrinks away, the checks go last first and the bar empties for the next run.
const LESSONS = [-52, 12, 76] // each lesson row's centre y on the panel
const CHECK = [20, 36, 52] // each lesson's check pops in
const STEP = 10 // frames the bar takes to step forward
const EARN = CHECK[2] + 12 // the badge leaves the panel
const LAND = EARN + 9 // the badge lands on the corner: the panel takes the hit
const CLEAR = 130 // the badge shrinks away
const UNCHECK = 136 // the checks go, last first
const EMPTY = 146 // the bar empties

// the progress bar steps up a third with each check, then empties
const BAR: Track<number> = [
  ...CHECK.flatMap((t, i): Track<number> => [[t, i / 3, EASY], [t + STEP, (i + 1) / 3, 0]]),
  [EMPTY, 1, IN],
  [EMPTY + 20, 0],
]

const MEDAL: Vec = [140, -170] // where the badge sits, over the panel's top right corner, in the root's space
const OUT_OF = facePoint(40, -110) // it is thrown up out of the panel's header
const FROM: Vec = [OUT_OF[0] - MEDAL[0], OUT_OF[1] - MEDAL[1]]

// the badge, upright: two ribbon tails, a gold rosette, a white disc, a gold star
const medal = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: poly([[x - 30, y + 18], [x - 6, y + 30], [x - 22, y + 80], [x - 34, y + 66], [x - 50, y + 72]], 4), fill: 'main', depth: 0.4 },
  { d: poly([[x + 30, y + 18], [x + 6, y + 30], [x + 22, y + 80], [x + 34, y + 66], [x + 50, y + 72]], 4), fill: 'hot', depth: 0.4 },
  { d: rosette(x, y, 48, 10), fill: 'gold', depth: 0.8 },
  { d: ellipse(x, y, 32), fill: 'white', depth: 0.3 },
  { d: star(x, y + 2, 17, 0.48, 5, 3), fill: 'gold', depth: 0.4 },
]

const tick = (y: number, i: number): Layer => ({
  parent: 'panel',
  a: [96, y],
  p: [96, y],
  m: popIn(CHECK[i], UNCHECK + (LESSONS.length - 1 - i) * 3),
  shapes: checkBadge([96, y], 18, 0.5),
})

const trainingModule: Icon = {
  name: 'training-module',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 280], s: [90, 90], shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      m: hit(LAND, [2, 8], 0.6),
      shapes: [
        { d: rect(-150, -168, 300, 336, 28), fill: 'white', depth: 1 },
        { d: rect(-124, -142, 58, 58, 14), fill: 'main', depth: 0.4 },
        { d: poly([[-104, -126], [-80, -113], [-104, -100]], 3), fill: 'white' },
        { d: line([-46, -124], [60, -124]), line: 7, round: true },
        { d: line([-46, -100], [10, -100]) },
        ...LESSONS.flatMap((y): ReadonlyArray<Shape> => [
          { d: rect(-124, y - 25, 248, 50, 14), fill: 'paper', depth: 0.3 },
          { d: line([-102, y], [40, y]) },
          { d: ellipse(96, y, 18), fill: 'grey', depth: 0.2 },
        ]),
        { d: pill(-124, 122, 248, 24), fill: 'paper', depth: 0.3 },
        { d: line([-112, 134], [112, 134]), line: 12, round: true, trim: BAR },
      ],
    },
    ...LESSONS.map(tick),
    {
      parent: 'root',
      a: MEDAL,
      p: MEDAL,
      m: { p: spring([0, 0], EARN, 0.7, FROM) },
      s: popScale(EARN, CLEAR),
      shapes: medal(MEDAL),
    },
    glow('root', [MEDAL[0] + 70, MEDAL[1] + 40], 20, popIn(LAND + 4, CLEAR - 8)),
    glow('root', [-190, -120], 15, popIn(LAND + 10, CLEAR - 2)),
  ],
}

export default trainingModule
