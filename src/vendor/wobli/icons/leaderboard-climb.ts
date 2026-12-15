// Leaderboard Climb
import { ellipse, line, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, numeral, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A leaderboard of four players with the highlighted player in fourth. That row lifts proud and climbs to the top while the
// three above it each step down a place, followers a few frames behind; as it lands in first a crown pops on it with a sparkle.
// After the hold everything goes home along the way it came and the crown pops off.
const RANKS = 4
const ROW = { x: -98, w: 222, h: 50 }
const RANK_Y = (i: number) => -92 + i * 62 // the top of each place's row
const CLIMB = 14 // the player row sets off
const CLIMB_LEN = 30
const FOLLOW = 4 // each row it passes moves this many frames after the last
const ARRIVE = CLIMB + CLIMB_LEN // first place: the crown pops
const BACK = 136 // everyone goes home
const BACK_LEN = 26
const PLAYER = RANKS - 1 // the climbing row starts in last place
const LIFT: [number, number] = [100, 100]
const PROUD: [number, number] = [106, 106]
const COLORS: ReadonlyArray<Shape['fill']> = ['ok', 'gold', 'hot']

// one row drawn at the top, moved to its place by its layer: an avatar, a name and a score bar
const row = (fill: Shape['fill'], avatar: Shape['fill'], score: number): ReadonlyArray<Shape> => [
  { d: rect(ROW.x, 0, ROW.w, ROW.h, 14), fill, depth: fill === 'main' ? 0.7 : 0.3 },
  { d: ellipse(ROW.x + 28, ROW.h / 2, 14), fill: avatar, depth: 0.3 },
  { d: line([ROW.x + 54, ROW.h / 2], [ROW.x + 54 + score, ROW.h / 2]), line: 7, round: true },
]

const other = (i: number): Layer => {
  const t = CLIMB + (PLAYER - 1 - i) * FOLLOW + 4
  return {
    parent: 'board',
    p: outAndBack<Vec>([0, RANK_Y(i)], [0, RANK_Y(i + 1)], t, CLIMB_LEN - 8, BACK + (PLAYER - 1 - i) * FOLLOW, BACK_LEN - 8),
    shapes: row('paper', COLORS[i], 110 - i * 18),
  }
}

const CROWN_AT: Vec = [ROW.x + ROW.w - 30, ROW.h / 2] // the crown sits on the right end of the row
const CROWN = poly(([[-22, 14], [-26, -14], [-12, -2], [0, -20], [12, -2], [26, -14], [22, 14]] as const).map(([x, y]): Vec => [CROWN_AT[0] + x, CROWN_AT[1] + y]), 3)

const leaderboardClimb: Icon = {
  name: 'leaderboard-climb',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-160, -158, 320, 316, 28), fill: 'white', depth: 1 },
        { d: poly([[-160, -158], [160, -158], [160, -112], [-160, -112]], [28, 28, 0, 0]), fill: 'deep' },
        { d: line([-120, -135], [-40, -135]), line: 6, round: true },
        ...Array.from({ length: RANKS }, (_, i): ReadonlyArray<Shape> => [
          { d: ellipse(-128, RANK_Y(i) + ROW.h / 2, 18), fill: i ? 'paper' : 'gold', depth: 0.3 },
          { d: numeral(i + 1, -135, RANK_Y(i) + ROW.h / 2 - 11, 14, 22), line: 4 },
        ]).flat(),
      ],
    },
    ...Array.from({ length: PLAYER }, (_, i) => other(i)),
    {
      id: 'player',
      parent: 'board',
      a: [ROW.x + ROW.w / 2, ROW.h / 2],
      p: outAndBack<Vec>([ROW.x + ROW.w / 2, RANK_Y(PLAYER) + ROW.h / 2], [ROW.x + ROW.w / 2, RANK_Y(0) + ROW.h / 2], CLIMB, CLIMB_LEN, BACK, BACK_LEN),
      m: [{ s: outAndBack<Vec>(LIFT, PROUD, CLIMB, 8, ARRIVE - 8, 8) }, { s: outAndBack<Vec>(LIFT, PROUD, BACK, 8, BACK + BACK_LEN - 8, 8) }],
      shapes: row('main', 'white', 130),
    },
    { parent: 'player', a: CROWN_AT, p: CROWN_AT, m: popIn(ARRIVE, BACK - 6), shapes: [{ d: CROWN, fill: 'gold', depth: 0.5 }] },
    glow('root', [170, -170], 22, popIn(ARRIVE + 2, BACK - 10)),
    glow('root', [-200, -80], 15, popIn(ARRIVE + 8, BACK - 4)),
  ],
}

export default leaderboardClimb
