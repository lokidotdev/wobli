// Help Center Search
import { ellipse, line, pill, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A help centre with an empty search bar. The query types itself in, the magnifier gives a nod, and three article cards pop in
// under the bar one after another, the best match first in the main colour, with a sparkle. After the hold the cards go, last
// first, and the query erases.
const BAR = { x: -146, y: -150, w: 292, h: 56 }
const TYPE = 8 // the query starts typing
const TYPE_LEN = 24
const SEARCH = TYPE + TYPE_LEN + 2 // the magnifier nods: the results come
const CARDS = [-70, 0, 70] // each article card's top, under the bar
const CARD = { x: -146, w: 292, h: 58 }
const CARD_GAP = 8
const FIRST = SEARCH + 6
const LAST = FIRST + CARD_GAP * (CARDS.length - 1)
const CLEAR = 128 // the cards go, last first
const ERASE = 144 // the query erases
const QUERY: Track<number> = [[TYPE, 0, EASY], [TYPE + TYPE_LEN, 1, 0], [ERASE, 1, IN], [ERASE + 14, 0]]
const LENS: Vec = [BAR.x + BAR.w - 36, BAR.y + 24]

const card = (y: number, i: number): Layer => {
  const mid: Vec = [0, y + CARD.h / 2]
  return {
    parent: 'panel',
    a: mid,
    p: mid,
    s: popScale(FIRST + i * CARD_GAP, CLEAR + (CARDS.length - 1 - i) * 4),
    shapes: [
      { d: rect(CARD.x, y, CARD.w, CARD.h, 14), fill: i ? 'white' : 'tint', depth: 0.5 },
      { d: rect(CARD.x + 14, y + 12, 34, 34, 8), fill: i ? 'grey' : 'main', depth: 0.3 },
      { d: line([CARD.x + 64, y + 22], [CARD.x + (i === 1 ? 210 : 240), y + 22]), line: 5 },
      { d: line([CARD.x + 64, y + 40], [CARD.x + 170, y + 40]), line: 4 },
    ],
  }
}

const lens = (): ReadonlyArray<Shape> => [
  { d: line([LENS[0] + 9, LENS[1] + 9], [LENS[0] + 20, LENS[1] + 20]), line: 7, round: true },
  { d: ellipse(LENS[0], LENS[1], 13), fill: 'white', depth: 0.3 },
]

const helpCenterSearch: Icon = {
  name: 'help-center-search',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 270], s: [96, 96], shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-170, -180, 340, 360, 28), fill: 'paper', depth: 1 },
        { d: pill(BAR.x, BAR.y, BAR.w, BAR.h), fill: 'white', depth: 0.6 },
        { d: line([BAR.x + 26, BAR.y + BAR.h / 2], [BAR.x + 190, BAR.y + BAR.h / 2]), line: 6, round: true, trim: QUERY },
      ],
    },
    { parent: 'panel', a: LENS, p: LENS, s: [[SEARCH, [100, 100], EASY], [SEARCH + 5, [120, 120], EASY], [SEARCH + 12, [100, 100]]], shapes: lens() },
    ...CARDS.map(card),
    glow('root', [180, -200], 22, popIn(LAST + 4, CLEAR - 8)),
    glow('root', [-200, -60], 15, popIn(LAST + 10, CLEAR - 2)),
  ],
}

export default helpCenterSearch
