// Color Picker
import { ellipse, rect } from '../engine.ts'
import { EASY, IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Shape, Track, Vec } from '../engine.ts'

// A design card with a grid of colour swatches and an empty colour well. The eyedropper glides to one swatch and dips into
// it; its bulb takes the colour. It glides to the well and dips again, and the well fills with that colour from the middle,
// with a sparkle; the dropper goes back to rest. After the hold the well empties and the bulb clears.
const SWATCHES: ReadonlyArray<readonly [Vec, Shape['fill']]> = [
  [[-140, -110], 'main'],
  [[-70, -110], 'gold'],
  [[-140, -40], 'hot'],
  [[-70, -40], 'ok'],
  [[-140, 30], 'deep'],
  [[-70, 30], 'tint'],
] // each swatch's middle and colour
const PICK = SWATCHES[2][0]
const WELL: Vec = [64, -64]
const REST: Vec = [120, 104] // the dropper's tip at rest, clear of the well
const TO_PICK = 8
const DIP1 = TO_PICK + 20 // it dips into the swatch: the bulb takes the colour
const TO_WELL = DIP1 + 10
const DIP2 = TO_WELL + 20 // it dips into the well: the well fills
const HOME = DIP2 + 10
const HOME_LEN = 20
const CLEAR = 132

const TIP: Track<Vec> = [
  [TO_PICK, REST, EASY],
  [DIP1 - 4, PICK, 0],
  [TO_WELL, PICK, EASY],
  [DIP2 - 4, WELL, 0],
  [HOME, WELL, EASY],
  [HOME + HOME_LEN, REST],
]
const DIPS: ReadonlyArray<Key<Vec>> = [DIP1, DIP2].flatMap((t): ReadonlyArray<Key<Vec>> => [[t - 4, [0, 0], SOFT], [t, [0, 10], IN], [t + 6, [0, 0]]])

// the eyedropper about its tip at 0 0, standing up; the layer leans it over
const dropper = (bulb: Shape['fill']): ReadonlyArray<Shape> => [
  { d: rect(-6, -26, 12, 26, 5), fill: 'white', depth: 0.3 },
  { d: rect(-14, -110, 28, 88, 10), fill: 'white', depth: 0.4 },
  { d: rect(-22, -128, 44, 22, 8), fill: 'deep', depth: 0.5 },
  { d: ellipse(0, -156, 28), fill: bulb, depth: 0.6 },
]

const colorPicker: Icon = {
  name: 'color-picker',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 258], s: [96, 96], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-190, -160, 380, 280, 28), fill: 'white', depth: 1 },
        ...SWATCHES.map(([[x, y], fill]): Shape => ({ d: rect(x - 28, y - 28, 56, 56, 12), fill, depth: 0.3 })),
        { d: ellipse(WELL[0], WELL[1], 58), fill: 'paper', depth: 0.3 },
      ],
    },
    { parent: 'card', a: WELL, p: WELL, m: hit(DIP2, [0, 6], 0.5), s: popScale(DIP2, CLEAR), shapes: [{ d: ellipse(WELL[0], WELL[1], 50), fill: 'hot', depth: 0.3 }] },
    {
      id: 'dropper',
      parent: 'card',
      p: TIP,
      m: { p: DIPS },
      r: 28,
      shapes: dropper('grey'),
    },
    { parent: 'dropper', a: [0, -156], p: [0, -156], m: popIn(DIP1, CLEAR - 4), shapes: [{ d: ellipse(0, -156, 28), fill: 'hot', depth: 0.6 }] },
    glow('root', [210, -190], 22, popIn(DIP2 + 4, CLEAR - 8)),
    glow('root', [-220, 40], 15, popIn(DIP2 + 10, CLEAR - 2)),
  ],
}

export default colorPicker
