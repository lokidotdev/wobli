// Design to Code
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// An artboard with an image, a heading and a button turns edge on and flips over into a code window. Its lines of code
// type themselves in, one after another, and a code badge pops onto the corner with a sparkle. After the hold the lines
// rub back out, last first, and the window flips back into the artboard.
const BOARD = { x: -150, y: -126, w: 300, h: 252 }
const MID: Vec = [0, 0]

const FLIP = 22 // the artboard turns edge on
const TURN = 10 // frames for each half of the flip
const TYPE = FLIP + TURN * 2 + 4 // the first code line starts typing
const LINE_STEP = 5
const LINE_LEN = 10
const BADGE_IN = TYPE + LINE_STEP * 4 + LINE_LEN + 4
const CLEAR = 112 // the badge pops away
const RUB = CLEAR + 4 // lines rub out, last first
const FLIP_BACK = RUB + LINE_STEP * 4 + LINE_LEN + 4

// a turn about the board's middle: full width to edge on, then edge on to full width
const fold = (t: number): Track<Vec> => [[t, [100, 100], IN], [t + TURN, [0, 100]]]
const unfold = (t: number): Track<Vec> => [[t, [0, 100], SOFT], [t + TURN, [100, 100]]]
const BOARD_S: Track<Vec> = [...fold(FLIP), ...unfold(FLIP_BACK + TURN)]
const CODE_S: Track<Vec> = [[0, [0, 100]], ...unfold(FLIP + TURN), ...fold(FLIP_BACK)]

// the code: each line's indent, length and colour
const CODE: ReadonlyArray<readonly [number, number, Shape['fill']]> = [
  [0, 120, 'main'],
  [28, 150, 'gold'],
  [56, 96, 'ok'],
  [28, 130, 'white'],
  [0, 70, 'main'],
]
const CODE_X = BOARD.x + 30
const codeY = (i: number) => -58 + i * 34
const codeLine = (i: number, w: number) => pill(CODE_X + CODE[i][0], codeY(i) - 9, Math.max(w, 18), 18)

const BADGE: Vec = [BOARD.x + BOARD.w - 4, BOARD.y + 6]

const artboard: ReadonlyArray<Shape> = [
  { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 24), fill: 'white', depth: 1 },
  { d: rect(BOARD.x + 22, BOARD.y + 22, BOARD.w - 44, 110, 16), fill: 'tint', depth: 0.2 },
  { d: poly([[-96, -26], [-46, -76], [-10, -40], [20, -60], [96, -26]], [3, 6, 5, 6, 3]), fill: 'main', depth: 0.2 },
  { d: ellipse(70, -90, 14), fill: 'gold', depth: 0.2 },
  { d: line([BOARD.x + 26, 28], [BOARD.x + 170, 28]), line: 10, round: true },
  { d: line([BOARD.x + 26, 56], [BOARD.x + 130, 56]), line: 5, round: true },
  { d: pill(BOARD.x + 24, 76, 110, 34), fill: 'main', depth: 0.4 },
]

const codeWindow: ReadonlyArray<Shape> = [
  { d: rect(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 24), fill: 'deep', depth: 1 },
  ...([['hot', 0], ['gold', 1], ['ok', 2]] as const).map(([fill, i]): Shape => ({ d: ellipse(BOARD.x + 30 + i * 26, BOARD.y + 26, 8), fill, line: 4 })),
]

const codeLines = (): ReadonlyArray<Layer> =>
  CODE.map(([, w, fill], i) => {
    const back = RUB + (CODE.length - 1 - i) * LINE_STEP
    return { parent: 'code', ip: TYPE + i * LINE_STEP, op: back + LINE_LEN, shapes: [{ d: outAndBack(codeLine(i, 0), codeLine(i, w), TYPE + i * LINE_STEP, LINE_LEN, back, LINE_LEN), fill, depth: 0.2 }] }
  })

const designToCode: Icon = {
  name: 'design-to-code',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'face', a: MID, p: MID, s: BOARD_S, shapes: artboard },
    { id: 'code', parent: 'face', a: MID, p: MID, s: CODE_S, shapes: codeWindow },
    ...codeLines(),
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      s: popScale(BADGE_IN, CLEAR),
      shapes: [
        { d: ellipse(BADGE[0], BADGE[1], 36), fill: 'gold', depth: 0.7 },
        { d: line([BADGE[0] - 10, BADGE[1] - 12], [BADGE[0] - 22, BADGE[1]], [BADGE[0] - 10, BADGE[1] + 12]), line: 5, round: true },
        { d: line([BADGE[0] + 10, BADGE[1] - 12], [BADGE[0] + 22, BADGE[1]], [BADGE[0] + 10, BADGE[1] + 12]), line: 5, round: true },
        { d: line([BADGE[0] + 5, BADGE[1] - 14], [BADGE[0] - 5, BADGE[1] + 14]), line: 5, round: true },
      ],
    },
    glow('root', [-206, -180], 20, popIn(BADGE_IN + 4, CLEAR - 10)),
    glow('root', [210, 60], 14, popIn(BADGE_IN + 10, CLEAR - 4)),
  ],
}

export default designToCode
