// Accept Terms
import { line, pill, rect } from '../engine.ts'
import { EASY, IN } from '../motions.ts'
import { EXT, FACE, LINE, check, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A terms window: the text scrolls up to its end and settles; the agree box ticks, and the accept button fills green from its
// left edge and swells, with a sparkle. After the hold the button drains, the tick erases and the text scrolls back to the top.
const VIEW = { x: -126, y: -120, w: 252, h: 166 } // the scrolling text window
const LINES = 14
const LINE_GAP = 22
const SCROLL = 8 // the text starts scrolling
const SCROLL_LEN = 36
const BY = -(LINES * LINE_GAP - VIEW.h + 20) // to the end of the text
const TICK = SCROLL + SCROLL_LEN + 4 // the agree box ticks
const TICK_LEN = 8
const FILL = TICK + TICK_LEN + 2 // the button fills
const FILL_LEN = 16
const DONE = FILL + FILL_LEN
const DRAIN = 130 // the button drains, the tick erases, the text scrolls home
const BTN = { x: -126, y: 106, w: 252, h: 44 }
const btn = (k: number) => pill(BTN.x, BTN.y, Math.max(BTN.h, BTN.w * k), BTN.h)
const BUTTON: Track<string> = [[FILL, btn(0), EASY], [DONE, btn(1), 0], [DRAIN, btn(1), EASY], [DRAIN + 16, btn(0)]]
const TICKED: Track<number> = [[TICK, 0, EASY], [TICK + TICK_LEN, 1, 0], [DRAIN + 10, 1, IN], [DRAIN + 18, 0]]
const BOX: Vec = [-106, 76]

const text = (): ReadonlyArray<Shape> =>
  Array.from({ length: LINES }, (_, i): Shape => {
    const y = VIEW.y + 22 + i * LINE_GAP
    const w = i % 5 === 4 ? 110 : 200 - (i % 3) * 26
    return i % 5 === 0 ? { d: line([VIEW.x + 18, y], [VIEW.x + 110, y]), line: 7, round: true } : { d: line([VIEW.x + 18, y], [VIEW.x + 18 + w, y]), line: 4 }
  })

const acceptTerms: Icon = {
  name: 'accept-terms',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], m: { s: outAndBack<Vec>([100, 100], [105, 105], DONE, 6, DONE + 6, 16) }, shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-150, -150, 300, 320, 28), fill: 'white', depth: 1 },
        { d: rect(VIEW.x + VIEW.w + 6, VIEW.y, 10, VIEW.h, 5), fill: 'paper', depth: 0.2 },
        { d: rect(BOX[0] - 18, BOX[1] - 18, 36, 36, 8), fill: 'paper', depth: 0.3 },
        { d: line([BOX[0] + 32, BOX[1]], [BOX[0] + 150, BOX[1]]), line: 4 },
        { d: pill(BTN.x, BTN.y, BTN.w, BTN.h), fill: 'paper', depth: 0.4 },
      ],
    },
    { id: 'view', parent: 'card', shapes: [{ d: rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h, 14), fill: 'paper', depth: 0.2 }] },
    { parent: 'card', clip: 'view', p: outAndBack<Vec>([0, 0], [0, BY], SCROLL, SCROLL_LEN, DRAIN + 6, 30), shapes: text() },
    // the scroll thumb runs down its track as the text goes up
    { parent: 'card', p: outAndBack<Vec>([0, 0], [0, VIEW.h - 50], SCROLL, SCROLL_LEN, DRAIN + 6, 30), shapes: [{ d: rect(VIEW.x + VIEW.w + 6, VIEW.y, 10, 50, 5), fill: 'deep', depth: 0.3 }] },
    { parent: 'card', shapes: [{ d: check(BOX, 40), line: 8, trim: TICKED }] },
    // the fill only shows while the button is filling or full
    { parent: 'card', ip: FILL, op: DRAIN + 16, shapes: [{ d: BUTTON, fill: 'ok', depth: 0.4 }] },
    glow('root', [170, -170], 22, popIn(DONE + 2, DRAIN - 8)),
    glow('root', [-200, -60], 15, popIn(DONE + 8, DRAIN - 2)),
  ],
}

export default acceptTerms
