// Notification Settings
import { ellipse, line, rect } from '../engine.ts'
import { EASY } from '../motions.ts'
import { BELL, BELL_LIP, EXT, FACE, LINE, glow, outAndBack, popIn, popScale, toggle } from '../parts.ts'
import type { Icon, Layer, Shape, Track } from '../engine.ts'

// A notification settings card with a bell at its head and three switches beneath. The switches flip on one after another,
// and the bell rocks each time one lands; when the last is on, a red dot pops onto the bell. After a hold the dot goes and
// the switches flip off, last first.
const CARD = { x: -150, y: -186, w: 300, h: 388 }
const BELL_K = 0.38 // the bell's scale; its outline kept at the house weight
const HANG = [0, CARD.y + 38] as const
const ROWS = [14, 84, 154]
const ON = 16 // the first switch starts on
const STEP = 18
const FLIP_LEN = 16
const OFF = 124 // the last switch starts off
const on = (i: number) => ON + i * STEP
const off = (i: number) => OFF + (ROWS.length - 1 - i) * 8
const ALL_ON = on(ROWS.length - 1) + FLIP_LEN

// a small rock each time a switch lands
const rock: Track<number> = ROWS.flatMap((_, i) => [
  [on(i) + FLIP_LEN - 2, 0, EASY] as const,
  [on(i) + FLIP_LEN + 3, 10, EASY] as const,
  [on(i) + FLIP_LEN + 8, -6, EASY] as const,
  [on(i) + FLIP_LEN + 13, 0, 0] as const,
])

const row = (y: number, i: number): ReadonlyArray<Layer> => [
  { parent: 'face', shapes: [{ d: ellipse(CARD.x + 40, y, 16), fill: (['main', 'hot', 'gold'] as const)[i], depth: 0.4 }, { d: line([CARD.x + 70, y], [CARD.x + (i === 1 ? 140 : 160), y]), line: 6, round: true }] },
  ...toggle('face', CARD.x + CARD.w - 112, y, on(i), FLIP_LEN, off(i)),
]

const notificationSettings: Icon = {
  name: 'notification-settings',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], s: [90, 90], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [{ d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'white', depth: 1 }, ...[-30, 119].map((y): Shape => ({ d: line([CARD.x + 24, y], [CARD.x + CARD.w - 24, y]), line: 3 }))] },
    // the bell: hangs at the card's head and rocks on each switch
    {
      id: 'bell',
      parent: 'face',
      a: [HANG[0], HANG[1]],
      p: [HANG[0], HANG[1]],
      r: rock,
      shapes: [],
    },
    {
      parent: 'bell',
      a: [0, -116],
      p: [HANG[0], HANG[1]],
      s: [BELL_K * 100, BELL_K * 100],
      shapes: [
        { d: ellipse(0, 112, 24), fill: 'hot', depth: 0.8, line: LINE / BELL_K },
        { d: BELL, fill: 'gold', depth: 1, line: LINE / BELL_K },
        { d: BELL_LIP, fill: 'gold', depth: 1, line: LINE / BELL_K },
      ],
    },
    {
      parent: 'bell',
      a: [HANG[0] + 36, HANG[1] + 4],
      p: [HANG[0] + 36, HANG[1] + 4],
      s: popScale(ALL_ON, OFF - 6),
      m: { s: outAndBack([100, 100], [118, 118], ALL_ON + 30, 8, ALL_ON + 38, 10) },
      shapes: [{ d: ellipse(HANG[0] + 36, HANG[1] + 4, 14), fill: 'hot', depth: 0.5 }],
    },
    ...ROWS.flatMap(row),
    glow('root', [-170, -190], 20, popIn(ALL_ON + 4, OFF - 16)),
    glow('root', [180, -120], 14, popIn(ALL_ON + 10, OFF - 10)),
  ],
}

export default notificationSettings
