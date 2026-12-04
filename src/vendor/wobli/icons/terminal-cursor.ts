// Terminal Cursor
import { ellipse, pill, poly, rect } from '../engine.ts'
import { IN } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Vec } from '../engine.ts'

// A terminal window waits at its prompt with a blinking block cursor. A command types out key by key, the cursor stepping
// ahead of it; the output lines pop in under it, and a fresh prompt appears with the cursor blinking on it. After a hold the
// screen clears, last line first, and the cursor goes back to the first prompt.
const WIN = { x: -176, y: -140, w: 352, h: 272 }
const BAR_H = 44
const ROW_H = 40
const ROW0 = WIN.y + BAR_H + 38 // the first row's centre line
const TEXT_X = WIN.x + 58 // where text starts, after the prompt
const row = (i: number) => ROW0 + i * ROW_H
const CMD_W = 176
const KEYS = 8 // keystrokes in the command
const TYPE = 14 // the first key
const KEY_STEP = 4
const TYPED = TYPE + KEYS * KEY_STEP
const OUTPUTS: ReadonlyArray<{ w: number; fill: Shape['fill'] }> = [
  { w: 236, fill: 'grey' },
  { w: 150, fill: 'ok' },
]
const OUT_AT = (k: number) => TYPED + 8 + k * 8
const PROMPT2 = OUT_AT(OUTPUTS.length) + 4 // the fresh prompt
const CLEAR = 134
const LAST = 3 // the fresh prompt's row

const chevron = (y: number): Shape => ({ d: poly([[WIN.x + 26, y - 10], [WIN.x + 42, y], [WIN.x + 26, y + 10]], 2), fill: 'gold', depth: 0.2 })

// the command grows key by key from its left end
const typing: Array<Key<Vec>> = [
  ...Array.from({ length: KEYS + 1 }, (_, k): Key<Vec> => [TYPE + k * KEY_STEP, [(k / KEYS) * 100, 100], 0]),
  [CLEAR + 12, [100, 100], IN],
  [CLEAR + 22, [0, 100]],
]
// the cursor steps after it, drops to each new prompt, and goes home on the clear
const cursorSteps: Array<Key<Vec>> = [
  ...Array.from({ length: KEYS + 1 }, (_, k): Key<Vec> => [TYPE + k * KEY_STEP, [(k / KEYS) * CMD_W + (k ? 8 : 0), 0], 0]),
  [PROMPT2, [0, LAST * ROW_H], 0],
  [CLEAR + 24, [0, 0], 0],
  [180, [0, 0]],
]

const output = ({ w, fill }: (typeof OUTPUTS)[number], k: number): Layer => {
  const y = row(k + 1)
  return { parent: 'face', a: [TEXT_X - 32, y], p: [TEXT_X - 32, y], s: popScale(OUT_AT(k), CLEAR + (OUTPUTS.length - k) * 4), shapes: [{ d: pill(TEXT_X - 32, y - 8, w, 16), fill, line: false }] }
}

const terminalCursor: Icon = {
  name: 'terminal-cursor',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(WIN.x, WIN.y, WIN.w, WIN.h, 24), fill: 'deep', depth: 1 },
        { d: poly([[WIN.x, WIN.y], [WIN.x + WIN.w, WIN.y], [WIN.x + WIN.w, WIN.y + BAR_H], [WIN.x, WIN.y + BAR_H]], [24, 24, 0, 0]), fill: 'white' },
        ...(['hot', 'gold', 'ok'] as const).map((fill, i): Shape => ({ d: ellipse(WIN.x + 28 + i * 26, WIN.y + BAR_H / 2, 8), fill, line: 4 })),
        chevron(row(0)),
      ],
    },
    { parent: 'face', a: [TEXT_X, row(0)], p: [TEXT_X, row(0)], s: typing, shapes: [{ d: pill(TEXT_X, row(0) - 8, CMD_W, 16), fill: 'white', line: false }] },
    ...OUTPUTS.map(output),
    { parent: 'face', a: [WIN.x + 34, row(LAST)], p: [WIN.x + 34, row(LAST)], s: popScale(PROMPT2 - 4, CLEAR), shapes: [chevron(row(LAST))] },
    // the block cursor: steps with the keys, blinks while it waits
    {
      parent: 'face',
      a: [TEXT_X + 8, row(0)],
      p: [TEXT_X + 8, row(0)],
      m: [{ p: cursorSteps }, { s: [[0, [100, 100], 0], [18, [100, 0], 0], [36, [100, 100]]], loop: 36 }],
      shapes: [{ d: rect(TEXT_X, row(0) - 13, 16, 26, 3), fill: 'gold', line: false }],
    },
    glow('root', [-170, -170], 20, popIn(PROMPT2, CLEAR - 16)),
    glow('root', [190, 100], 14, popIn(PROMPT2 + 6, CLEAR - 10)),
  ],
}

export default terminalCursor
