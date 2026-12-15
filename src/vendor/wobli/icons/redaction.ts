// Redaction
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, PAGE, glow, outAndBack, page, popIn, popScale } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A page of text. One after another, black bars slide in from the left over three sensitive phrases until each is covered,
// and a hidden badge, an eye struck through, pops onto the corner. After the hold the badge goes and the bars slide back the
// way they came, last first, uncovering the text.
const LEFT = PAGE.x + 26
const ROWS: ReadonlyArray<readonly [number, number]> = [
  [-96, 176],
  [-60, 156],
  [-24, 184],
  [12, 140],
  [48, 172],
  [84, 110],
] // each text line's y and length
const BARS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 50, 102],
  [3, 0, 92],
  [5, 12, 84],
] // the row each bar covers, where it starts along it and how long it is
const BAR_H = 24

const COVER = 16 // the first bar starts sliding
const COVER_LEN = 14
const STEP = 14
const coverAt = (i: number) => COVER + i * STEP
const HIDDEN = coverAt(BARS.length - 1) + COVER_LEN + 4 // the badge pops
const CLEAR = 126 // the badge pops away
const UNCOVER = CLEAR + 8 // the bars slide back, last first
const UNCOVER_LEN = 12

const bar = ([r, x, w]: (typeof BARS)[number], share: number) => rect(LEFT + x - 6, ROWS[r][0] - BAR_H / 2, Math.max((w + 12) * share, 10), BAR_H, 6)

const BADGE: Vec = [PAGE.x + PAGE.w - 6, PAGE.y + PAGE.h - 20]

const redaction: Icon = {
  name: 'redaction',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [248, 258], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        ...page(),
        { d: line([LEFT, PAGE.y + 34], [LEFT + 96, PAGE.y + 34]), line: 10, round: true },
        ...ROWS.map(([y, w]): Shape => ({ d: line([LEFT, y], [LEFT + w, y]), line: 5, round: true })),
      ],
    },
    // each bar slides in from its left end, shown only while it is out
    ...BARS.map((b, i) => {
      const back = UNCOVER + (BARS.length - 1 - i) * 6
      return {
        parent: 'face',
        ip: coverAt(i),
        op: back + UNCOVER_LEN,
        shapes: [{ d: outAndBack(bar(b, 0), bar(b, 1), coverAt(i), COVER_LEN, back, UNCOVER_LEN), fill: 'ink' as const, depth: 0.3 }],
      }
    }),
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      s: popScale(HIDDEN, CLEAR),
      shapes: [
        { d: ellipse(BADGE[0], BADGE[1], 38), fill: 'gold', depth: 0.7 },
        { d: ellipse(BADGE[0], BADGE[1], 22, 13), fill: 'white' },
        { d: ellipse(BADGE[0], BADGE[1], 6), fill: 'ink', line: false },
        { d: line([BADGE[0] - 20, BADGE[1] + 16], [BADGE[0] + 20, BADGE[1] - 16]), line: 6, round: true },
      ],
    },
    glow('root', [-206, -180], 20, popIn(HIDDEN + 4, CLEAR - 10)),
    glow('root', [196, -120], 15, popIn(HIDDEN + 10, CLEAR - 4)),
  ],
}

export default redaction
