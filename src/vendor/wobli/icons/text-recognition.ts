// Text Recognition
import { ellipse, line, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, PAGE, glow, outAndBack, page, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track } from '../engine.ts'

// A page of text. A scan frame of corner brackets pops onto the first line, closes round it, and the line is read: a pale
// block grows under it. The frame jumps to the next line and the next, reading each, and when the last is read it pops away
// and a T badge pops onto the corner. After the hold the badge goes and the blocks shrink away, last first.
const LEFT = PAGE.x + 28
const ROWS: ReadonlyArray<readonly [number, number]> = [
  [-96, 156],
  [-54, 180],
  [-12, 128],
  [30, 170],
  [72, 104],
] // each text line's y and length
const PAD = { x: 16, y: 22 } // the frame's margin round a line
const ARM = 24 // its corner brackets' arms

const FRAME_IN = 8
const STEP = 14 // from one line to the next
const READ_LEN = 10 // a line's block grows this long, starting as the frame lands on it
const MOVE = 8 // the frame jumps to the next line this long
const readAt = (i: number) => FRAME_IN + 10 + i * STEP
const LAST = readAt(ROWS.length - 1) + READ_LEN
const FRAME_OUT = LAST + 4
const BADGE_IN = LAST + 8
const CLEAR = 140 // the badge pops away
const SHRINK = CLEAR + 8 // the blocks shrink, last first

// four corner brackets round a box; one command list for every box, so the frame morphs from line to line
const brackets = (x: number, y: number, w: number, h: number) =>
  [
    line([x, y + ARM], [x, y], [x + ARM, y]),
    line([x + w - ARM, y], [x + w, y], [x + w, y + ARM]),
    line([x + w, y + h - ARM], [x + w, y + h], [x + w - ARM, y + h]),
    line([x + ARM, y + h], [x, y + h], [x, y + h - ARM]),
  ].join('')
const box = (i: number) => {
  const [y, w] = ROWS[i]
  return brackets(LEFT - PAD.x, y - PAD.y, w + PAD.x * 2, PAD.y * 2)
}
const FRAME: Track<string> = ROWS.flatMap((_, i): ReadonlyArray<Key<string>> => (i ? [[readAt(i) - MOVE, box(i - 1), SNAP], [readAt(i), box(i), 0]] : [[readAt(0), box(0), 0]]))

const block = (i: number, w: number) => rect(LEFT - 6, ROWS[i][0] - 13, Math.max(w, 12), 26, 8)

const BADGE = [PAGE.x + PAGE.w - 8, PAGE.y + PAGE.h - 18] as const

const textRecognition: Icon = {
  name: 'text-recognition',
  frames: 180,
  still: 124,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [...page(), { d: line([LEFT, PAGE.y + 34], [LEFT + 90, PAGE.y + 34]), line: 10, round: true }] },
    // each line's block grows as it is read, shown only while it is there
    ...ROWS.map(([, w], i): Layer => {
      const back = SHRINK + (ROWS.length - 1 - i) * 4
      return { parent: 'face', ip: readAt(i), op: back + 10, shapes: [{ d: outAndBack(block(i, 0), block(i, w + 12), readAt(i), READ_LEN, back, 10), fill: 'tint' }] }
    }),
    { parent: 'face', shapes: ROWS.map(([y, w]): Shape => ({ d: line([LEFT, y], [LEFT + w, y]), line: 5, round: true })) },
    // the frame: pops on round the first line, jumps from line to line, pops off after the last
    {
      parent: 'face',
      a: [LEFT + 80, ROWS[2][0]],
      p: [LEFT + 80, ROWS[2][0]],
      s: popScale(FRAME_IN, FRAME_OUT),
      shapes: [{ d: FRAME, line: 9 }],
    },
    {
      parent: 'face',
      a: [...BADGE],
      p: [...BADGE],
      s: popScale(BADGE_IN, CLEAR),
      shapes: [
        { d: ellipse(BADGE[0], BADGE[1], 38), fill: 'main', depth: 0.7 },
        { d: line([BADGE[0] - 16, BADGE[1] - 14], [BADGE[0] + 16, BADGE[1] - 14]), line: 7, round: true },
        { d: line([BADGE[0], BADGE[1] - 14], [BADGE[0], BADGE[1] + 18]), line: 7, round: true },
      ],
    },
    glow('root', [-210, -190], 20, popIn(BADGE_IN + 4, CLEAR - 10)),
    glow('root', [200, -120], 15, popIn(BADGE_IN + 10, CLEAR - 4)),
  ],
}

export default textRecognition
