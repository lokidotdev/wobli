// Text Resize
import { pill, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { CURSOR, EXT, aaGlyph, FACE, LINE, PHONE_SCREEN, facePoint, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A phone shows a page of small text with an Aa button under it. The pointer taps the button, which dips, and the text grows:
// line by line from the top, each one gets taller and moves down to make room. After the hold the pointer taps again and
// the lines shrink back to their small size, last first.
const BUTTON: Vec = [0, 100]
const LEFT = -54
const SMALL = { top: -108, pitch: 22, h: 9, w: [108, 90, 104, 70, 96] }
const BIG = { top: -108, pitch: 35, h: 20, w: [108, 76, 100, 60, 84] }

const GROW = 24 // the first tap
const SHRINK = 122 // the second tap
const LAG = 3 // between neighbouring lines
const LEN = 14

const shape = (s: typeof SMALL, i: number) => pill(LEFT, s.top + i * s.pitch - s.h / 2, s.w[i], s.h)
const textLine = (i: number): Shape => {
  const d: Track<string> = [
    [GROW + 2 + i * LAG, shape(SMALL, i), SOFT],
    [GROW + 2 + i * LAG + LEN, shape(BIG, i), 0],
    [SHRINK + 2 + (SMALL.w.length - 1 - i) * LAG, shape(BIG, i), IN],
    [SHRINK + 2 + (SMALL.w.length - 1 - i) * LAG + LEN, shape(SMALL, i)],
  ]
  return { d, fill: i ? 'grey' : 'main', depth: 0.15 }
}
const BIG_AT = GROW + 2 + (SMALL.w.length - 1) * LAG + LEN

const pointer = (tap: number): Layer => ({
  parent: 'root',
  p: facePoint(BUTTON[0] + 10, BUTTON[1] + 8),
  ip: tap - 26,
  op: tap + 40,
  m: [{ p: outAndBack<Vec>([86, 34], [0, 0], tap - 22, 20, tap + 8, 20) }, { s: popScale(tap - 26, tap + 12) }],
  shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
})

const [bx, by] = BUTTON
const textResize: Icon = {
  name: 'text-resize',
  frames: 180,
  still: 88,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 252], s: [100, 100], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [...phoneBody(), { d: PHONE_SCREEN(), fill: 'white', depth: 0.2 }] },
    { parent: 'face', shapes: SMALL.w.map((_, i) => textLine(i)) },
    // the Aa button dips under each tap
    {
      parent: 'face',
      p: [...outAndBack<Vec>([0, 0], [-1, 5], GROW, 4, GROW + 5, 6), ...outAndBack<Vec>([0, 0], [-1, 5], SHRINK, 4, SHRINK + 5, 6)],
      shapes: [
        { d: rect(bx - 44, by - 26, 88, 52, 18), fill: 'gold', depth: 0.6 },
        ...aaGlyph(BUTTON),
      ],
    },
    pointer(GROW),
    pointer(SHRINK),
    glow('root', [-170, -190], 18, popIn(BIG_AT + 4, SHRINK - 30)),
    glow('root', [160, -60], 14, popIn(BIG_AT + 10, SHRINK - 24)),
  ],
}

export default textResize
