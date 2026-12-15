// Menu Browse
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, glow, outAndBack, phoneBody, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A phone shows a menu, a list of dishes. The list scrolls up two rows and settles; the dish that lands in the middle grows out
// of its row into a full card standing proud of the phone, with its price and an add button, and a sparkle answers. After the
// hold the card shrinks back into its row and the list scrolls home the way it came.
const ROW = { x: -58, w: 116, h: 52, gap: 62, top: -112 }
const DISHES: ReadonlyArray<Shape['fill']> = ['main', 'gold', 'ok', 'hot', 'main', 'gold', 'ok']
const ROW_Y = (i: number) => ROW.top + i * ROW.gap
const SCROLL = 10 // the list starts scrolling
const SCROLL_LEN = 30
const BY = -ROW.gap * 2 // two rows up
const PICK = 3 // the dish that ends up in the middle
const GROW = SCROLL + SCROLL_LEN + 6 // the card grows out of its row
const GROW_LEN = 18
const SHRINK = 124 // the card goes back into its row
const UNSCROLL = SHRINK + GROW_LEN + 4

const ROW_MID: Vec = [0, ROW_Y(PICK) + ROW.h / 2 + BY] // the picked row's middle once scrolled
const CARD_MID: Vec = [100, -24] // where the card stands, off the screen's right side
const SCROLLED: Track<Vec> = outAndBack<Vec>([0, 0], [0, BY], SCROLL, SCROLL_LEN, UNSCROLL, SCROLL_LEN)

// one menu row: a plate with food on it, the name and a price
const row = (fill: Shape['fill'], i: number): ReadonlyArray<Shape> => {
  const y = ROW_Y(i)
  return [
    { d: rect(ROW.x, y, ROW.w, ROW.h, 12), fill: 'white', depth: 0.3 },
    { d: ellipse(ROW.x + 26, y + ROW.h / 2, 15), fill: 'paper' },
    { d: ellipse(ROW.x + 26, y + ROW.h / 2, 8), fill, line: 4 },
    { d: line([ROW.x + 50, y + 18], [ROW.x + 98, y + 18]), line: 4 },
    { d: line([ROW.x + 50, y + 34], [ROW.x + 76, y + 34]), line: 4 },
  ]
}

// the dish card, centred on 0 0: a bowl on a pale panel, the name, a price tag and an add button
const card = (): ReadonlyArray<Shape> => [
  { d: rect(-88, -96, 176, 192, 22), fill: 'white', depth: 0.9 },
  { d: rect(-70, -78, 140, 84, 14), fill: 'tint', depth: 0.2 },
  { d: ellipse(0, -36, 40, 26), fill: 'white', depth: 0.4 },
  { d: ellipse(0, -40, 26, 14), fill: DISHES[PICK], line: 4 },
  { d: line([-70, 30], [36, 30]), line: 7, round: true },
  { d: pill(-70, 50, 64, 28), fill: 'gold', depth: 0.3 },
  { d: ellipse(50, 64, 20), fill: 'ok', depth: 0.5 },
  { d: line([40, 64], [60, 64]) },
  { d: line([50, 54], [50, 74]) },
]

const list: Layer = {
  parent: 'phone',
  clip: 'screen',
  p: SCROLLED,
  shapes: DISHES.flatMap((fill, i) => (i === PICK ? [] : row(fill, i))),
}
// the picked row rides the list on its own layer, so the card can grow out of it
const picked: Layer = { parent: 'phone', clip: 'screen', p: SCROLLED, shapes: row(DISHES[PICK], PICK) }

const menuBrowse: Icon = {
  name: 'menu-browse',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [214, 262], s: [108, 108], shapes: [] },
    { id: 'phone', parent: 'root', tilt: FACE, shapes: phoneBody(32, 'deep') },
    { id: 'screen', parent: 'phone', shapes: [{ d: PHONE_SCREEN(22), fill: 'tint' }] },
    list,
    picked,
    { parent: 'phone', shapes: [{ d: pill(-24, -128, 48, 12), fill: 'ink', line: false }] },
    {
      parent: 'phone',
      p: outAndBack<Vec>(ROW_MID, CARD_MID, GROW, GROW_LEN, SHRINK, GROW_LEN),
      s: outAndBack<Vec>([30, 0], [80, 80], GROW, GROW_LEN, SHRINK, GROW_LEN),
      ip: GROW,
      op: SHRINK + GROW_LEN,
      shapes: card(),
    },
    glow('root', [200, -150], 22, popIn(GROW + GROW_LEN, SHRINK - 6)),
    glow('root', [-150, -150], 15, popIn(GROW + GROW_LEN + 6, SHRINK)),
  ],
}

export default menuBrowse
