// Daily Reward
import { ellipse, line, poly, rect } from '../engine.ts'
import { spring } from '../motions.ts'
import { EXT, FACE, LINE, buzz, checkBadge, coin, facePoint, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A week of reward tiles: the first four days collected and checked, today's tile holding a gift, the last one still locked.
// The gift shakes, its lid pops up off one corner, and a coin is thrown up out of it and springs to a stop above with a sparkle.
// After the hold the coin shrinks away and the lid settles back down on its mirror of the way it went up.
const TILE = { w: 82, h: 82, gx: 96, gy: 100 }
const TILE_X = (c: number) => -136 + c * TILE.gx
const TILE_Y = (r: number) => -64 + r * TILE.gy
const TILES: ReadonlyArray<Vec> = [0, 1].flatMap((r) => [0, 1, 2].map((c): Vec => [TILE_X(c), TILE_Y(r)]))
const TODAY = 4
const MID: Vec = [TILES[TODAY][0] + TILE.w / 2, TILES[TODAY][1] + TILE.h / 2 + 2] // the gift's middle on the board

const SHAKE = 10 // the gift shakes
const POP = SHAKE + 22 // the lid pops up
const POP_LEN = 12
const THROW = POP + 4 // the coin leaves the box
const COIN_GONE = 126
const CLOSE = 140 // the lid comes back down
const CLOSE_LEN = 12

const LID_HINGE: Vec = [MID[0] - 42, MID[1] - 18] // the lid tips up off its left corner
const COIN_FROM: Vec = facePoint(MID[0], MID[1] - 20) // the coin leaves the box's mouth, in the root's space
const COIN_TO: Vec = [8, -132] // and is thrown this far up

// the gift box and its ribbon; the lid and bow are a separate layer
const box = (): ReadonlyArray<Shape> => {
  const [x, y] = MID
  return [
    { d: rect(x - 36, y - 18, 72, 54, 8), fill: 'main', depth: 0.8 },
    { d: rect(x - 9, y - 18, 18, 54, 2), fill: 'gold' },
  ]
}
const lid = (): ReadonlyArray<Shape> => {
  const [x, y] = MID
  return [
    { d: ellipse(x - 15, y - 42, 15, 11), fill: 'gold', depth: 0.4 },
    { d: ellipse(x + 15, y - 42, 15, 11), fill: 'gold', depth: 0.4 },
    { d: rect(x - 42, y - 36, 84, 22, 6), fill: 'main', depth: 0.6 },
    { d: rect(x - 10, y - 36, 20, 22, 2), fill: 'gold' },
  ]
}

const tile = ([x, y]: Vec, i: number): ReadonlyArray<Shape> => {
  const c: Vec = [x + TILE.w / 2, y + TILE.h / 2]
  if (i < TODAY) return [{ d: rect(x, y, TILE.w, TILE.h, 16), fill: 'paper', depth: 0.3 }, ...checkBadge(c, 20, 0.4)]
  if (i === TODAY) return [{ d: rect(x, y, TILE.w, TILE.h, 16), fill: 'tint', depth: 0.3 }]
  return [{ d: rect(x, y, TILE.w, TILE.h, 16), fill: 'grey', depth: 0.3 }, { d: poly([[c[0] - 12, c[1] - 4], [c[0] + 12, c[1] - 4], [c[0] + 12, c[1] + 16], [c[0] - 12, c[1] + 16]], 3), fill: 'white' }, { d: line([c[0] - 7, c[1] - 4], [c[0] - 7, c[1] - 12], [c[0] + 7, c[1] - 12], [c[0] + 7, c[1] - 4]), line: 4 }]
}

const dailyReward: Icon = {
  name: 'daily-reward',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 270], s: [100, 100], shapes: [] },
    {
      id: 'board',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-158, -134, 316, 268, 26), fill: 'white', depth: 1 },
        { d: poly([[-158, -134], [158, -134], [158, -86], [-158, -86]], [26, 26, 0, 0]), fill: 'hot' },
        { d: line([-128, -110], [-40, -110]), line: 6, round: true },
        ...TILES.flatMap(tile),
      ],
    },
    { id: 'gift', parent: 'board', a: [MID[0], MID[1] + 36], p: [MID[0], MID[1] + 36], m: buzz(SHAKE, 6, 5), shapes: box() },
    {
      parent: 'gift',
      a: LID_HINGE,
      p: outAndBack<Vec>(LID_HINGE, [LID_HINGE[0] - 4, LID_HINGE[1] - 30], POP, POP_LEN, CLOSE, CLOSE_LEN),
      r: outAndBack(0, -26, POP, POP_LEN, CLOSE, CLOSE_LEN),
      shapes: lid(),
    },
    { parent: 'root', p: COIN_FROM, m: { p: spring(COIN_TO, THROW, 0.7) }, s: popScale(THROW, COIN_GONE), shapes: coin(32, 0.6) },
    glow('root', [COIN_FROM[0] + COIN_TO[0] + 64, COIN_FROM[1] + COIN_TO[1] - 10], 20, popIn(THROW + 14, COIN_GONE - 6)),
    glow('root', [-200, -110], 15, popIn(THROW + 20, COIN_GONE)),
  ],
}

export default dailyReward
