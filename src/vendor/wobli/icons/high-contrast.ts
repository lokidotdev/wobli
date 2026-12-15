// High Contrast
import { ellipse, pill, rect } from '../engine.ts'
import { IN, SOFT, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn, sector } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A soft pastel card: pale avatar, grey lines, a washed out button. The contrast badge on its corner spins half a turn, and a
// dark panel wipes across the card from the left, leaving the same layout behind it in high contrast: black ground, white
// lines, a gold avatar and button. After the hold the badge spins back and the panel wipes off the way it came.
const CARD = { x: -196, y: -168, w: 340, h: 300 }
const R = 26 // the card's corner radius
const BADGE: Vec = [CARD.x + CARD.w - 6, CARD.y + 8]

const ON = 18 // the badge spins
const WIPE = ON + 6
const WIPE_LEN = 22
const OFF = 122
const UNWIPE = OFF + 6

// the dark panel: full height, its width growing from the left edge
const panel = (w: number) => rect(CARD.x, CARD.y, Math.max(w, R * 2), CARD.h, R)
const PANEL: Track<string> = [
  [WIPE, panel(0), SOFT],
  [WIPE + WIPE_LEN, panel(CARD.w), 0],
  [UNWIPE, panel(CARD.w), IN],
  [UNWIPE + WIPE_LEN, panel(0)],
]

// the layout, drawn in either palette
const layout = (hi: boolean): ReadonlyArray<Shape> => {
  const [mark, text] = hi ? (['gold', 'white'] as const) : (['tint', 'grey'] as const)
  const x = CARD.x + 34
  return [
    { d: ellipse(x + 36, CARD.y + 70, 36), fill: mark, depth: 0.3 },
    { d: pill(x + 92, CARD.y + 48, 150, 20), fill: text, depth: 0.15 },
    { d: pill(x + 92, CARD.y + 80, 100, 16), fill: text, depth: 0.15 },
    ...[150, 182].map((dy, i): Shape => ({ d: pill(x, CARD.y + dy, i ? 210 : 270, 16), fill: text, depth: 0.15 })),
    { d: pill(x, CARD.y + 224, 140, 46), fill: mark, depth: 0.4 },
  ]
}

const highContrast: Icon = {
  name: 'high-contrast',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [266, 270], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [{ d: rect(CARD.x, CARD.y, CARD.w, CARD.h, R), fill: 'white', depth: 1 }, ...layout(false)],
    },
    { id: 'panel', parent: 'face', ip: WIPE, op: UNWIPE + WIPE_LEN + 1, shapes: [{ d: PANEL, fill: 'ink' }] },
    { parent: 'face', clip: 'panel', ip: WIPE, op: UNWIPE + WIPE_LEN + 1, shapes: layout(true) },
    // the contrast badge: a white disc, half of it dark, spinning half a turn each way
    {
      parent: 'face',
      p: BADGE,
      r: [...springTurn(180, ON, 0.6), ...springTurn(0, OFF, 0.6, 180)] as Track<number>,
      shapes: [
        { d: ellipse(0, 0, 40), fill: 'white', depth: 0.7 },
        { d: sector(0.5, 30, 90, 270), fill: 'ink' },
        { d: ellipse(0, 0, 30) },
      ],
    },
    glow('root', [-226, -150], 18, popIn(WIPE + WIPE_LEN + 4, OFF - 10)),
    glow('root', [210, 150], 14, popIn(WIPE + WIPE_LEN + 10, OFF - 4)),
  ],
}

export default highContrast
