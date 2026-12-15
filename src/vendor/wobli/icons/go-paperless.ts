// Go Paperless
import { line, poly, rect } from '../engine.ts'
import { EASY } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, glow, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A stack of paper beside a phone. The sheets lift off the stack one at a time, shrink as they fly across and land on the
// phone's screen as tidy document rows; when the stack is gone a green leaf pops onto the phone, with a sparkle. After the hold
// the rows go and the sheets are back on the stack.
const PHONE_AT: Vec = [76, 10] // the phone's middle in the scene
const PHONE_S = 0.8
const SHEET = { w: 130, h: 160 }
const STACK: Vec = [-90, 70] // the top sheet's middle on the stack
const SHEETS = 3
const FLY = [10, 22, 34] // each sheet sets off, top first
const FLY_LEN = 16
const DONE = FLY[SHEETS - 1] + FLY_LEN
const RESET = 128 // the rows go
const BACK = RESET + 8 // the sheets pop back onto the stack, bottom first
const ROW_Y = [-80, -24, 32] // each document row's middle on the phone screen
const onPhone = (y: number): Vec => [PHONE_AT[0], PHONE_AT[1] + y * PHONE_S]

// a sheet drawn about 0 0, offset down the stack by its place in it
const sheet = (): ReadonlyArray<Shape> => [
  { d: rect(-SHEET.w / 2, -SHEET.h / 2, SHEET.w, SHEET.h, 8), fill: 'white', depth: 0.25 },
  ...[0, 1, 2, 3].map((k): Shape => ({ d: line([-SHEET.w / 2 + 20, -SHEET.h / 2 + 30 + k * 26], [SHEET.w / 2 - (k % 2 ? 40 : 20), -SHEET.h / 2 + 30 + k * 26]), line: 4 })),
]
const restAt = (i: number): Vec => [STACK[0] - i * 6, STACK[1] + i * 8]

// each sheet in two copies: the one resting on the stack, and the one that flies across and lands as a row
const resting = (i: number): Layer => ({ parent: 'scene', p: restAt(i), ip: 0, op: FLY[i], shapes: sheet() })
const restingBack = (i: number): Layer => ({ parent: 'scene', p: restAt(i), s: popScale(BACK + (SHEETS - 1 - i) * 4, 400), ip: BACK + (SHEETS - 1 - i) * 4, shapes: sheet() })
const flying = (i: number): Layer => {
  const to = onPhone(ROW_Y[i])
  const P: Track<Vec> = [[FLY[i], restAt(i), EASY], [FLY[i] + FLY_LEN, to]]
  const S: Track<Vec> = [[FLY[i], [100, 100], EASY], [FLY[i] + FLY_LEN, [30, 30]]]
  return { parent: 'scene', p: P, s: S, r: [[FLY[i], 0, EASY], [FLY[i] + FLY_LEN, -8]], ip: FLY[i], op: FLY[i] + FLY_LEN, shapes: sheet() }
}
const row = (i: number): Layer => {
  const c = onPhone(ROW_Y[i])
  return {
    parent: 'scene',
    a: c,
    p: c,
    m: popIn(FLY[i] + FLY_LEN - 2, RESET + i * 2),
    shapes: [
      { d: rect(c[0] - 46, c[1] - 20, 92, 40, 10), fill: 'white', depth: 0.3 },
      { d: rect(c[0] - 38, c[1] - 12, 20, 24, 4), fill: 'main' },
      { d: line([c[0] - 8, c[1] - 4], [c[0] + 34, c[1] - 4]), line: 4 },
      { d: line([c[0] - 8, c[1] + 8], [c[0] + 18, c[1] + 8]), line: 3 },
    ],
  }
}
const LEAF_AT: Vec = [PHONE_AT[0] + 56, PHONE_AT[1] + 90]
const leaf = (): ReadonlyArray<Shape> => {
  const [x, y] = LEAF_AT
  return [
    { d: poly([[x - 28, y + 24], [x - 22, y - 14], [x + 4, y - 30], [x + 30, y - 28], [x + 26, y + 2], [x + 4, y + 22]], [4, 22, 10, 4, 22, 14]), fill: 'ok', depth: 0.6 },
    { d: line([x - 26, y + 22], [x + 14, y - 14]), line: 4, round: true },
  ]
}

const goPaperless: Icon = {
  name: 'go-paperless',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [256, 250], s: [100, 100], shapes: [] },
    { id: 'scene', parent: 'root', tilt: FACE, shapes: [] },
    { parent: 'scene', p: PHONE_AT, s: [PHONE_S * 100, PHONE_S * 100], shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }] },
    ...[2, 1, 0].flatMap((i) => [resting(i), restingBack(i)]),
    ...[0, 1, 2].map(row),
    ...[0, 1, 2].map(flying),
    { parent: 'scene', a: LEAF_AT, p: LEAF_AT, m: popIn(DONE, RESET - 4), shapes: leaf() },
    glow('root', [200, -200], 22, popIn(DONE + 4, RESET - 8)),
    glow('root', [-210, -140], 15, popIn(DONE + 10, RESET - 2)),
  ],
}

export default goPaperless
