// Multiplayer Lobby
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { EASY, IN, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A lobby with four empty seats. Players pop into their seats one after another; then each one's ready check pops in under
// them, and as the last turns green the start button fills across, with a sparkle. After the hold the button drains, the checks
// go and the players leave, last in first out.
const SEATS = 4
const SEAT = { w: 62, h: 128, gap: 72, top: -84 }
const SEAT_X = (i: number) => -142 + i * SEAT.gap
const JOIN = 8 // the first player pops in
const JOIN_GAP = 8
const READY = JOIN + JOIN_GAP * SEATS + 4 // the first ready check
const READY_GAP = 6
const ALL_READY = READY + READY_GAP * (SEATS - 1)
const START_LEN = 18 // the start button fills
const GO = ALL_READY + START_LEN
const DRAIN = 128 // the button drains, then checks and players go
const LEAVE = DRAIN + 14
const COLORS: ReadonlyArray<Shape['fill']> = ['main', 'ok', 'gold', 'hot']

const BTN = { x: -110, y: 82, w: 220, h: 40 }
const btn = (k: number) => pill(BTN.x, BTN.y, Math.max(BTN.h, BTN.w * k), BTN.h)
const BUTTON: Track<string> = [[ALL_READY, btn(0), EASY], [GO, btn(1), 0], [DRAIN, btn(1), IN], [DRAIN + 12, btn(0)]]

// a player in a seat: head and shoulders on a coloured disc
const player = (i: number): Layer => {
  const c: Vec = [SEAT_X(i) + SEAT.w / 2, SEAT.top + 42]
  return {
    parent: 'panel',
    a: c,
    p: c,
    m: [twinkle(JOIN + i * JOIN_GAP), twinkle(LEAVE + (SEATS - 1 - i) * 3, true)],
    shapes: [
      { d: ellipse(c[0], c[1], 26), fill: COLORS[i], depth: 0.5 },
      { d: `M${c[0] - 16} ${c[1] + 18}A16 14 0 0 1 ${c[0] + 16} ${c[1] + 18}Z`, fill: 'white' },
      { d: ellipse(c[0], c[1] - 4, 9), fill: 'white' },
    ],
  }
}
const ready = (i: number): Layer => {
  const c: Vec = [SEAT_X(i) + SEAT.w / 2, SEAT.top + SEAT.h - 26]
  return { parent: 'panel', a: c, p: c, m: popIn(READY + i * READY_GAP, DRAIN + 6 + (SEATS - 1 - i) * 3), shapes: checkBadge(c, 16, 0.4) }
}

const multiplayerLobby: Icon = {
  name: 'multiplayer-lobby',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], m: { s: outAndBack<Vec>([100, 100], [105, 105], GO, 6, GO + 6, 16) }, shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-162, -150, 324, 296, 28), fill: 'white', depth: 1 },
        { d: poly([[-162, -150], [162, -150], [162, -104], [-162, -104]], [28, 28, 0, 0]), fill: 'deep' },
        { d: line([-130, -127], [-40, -127]), line: 6, round: true },
        ...Array.from({ length: SEATS }, (_, i): ReadonlyArray<Shape> => [
          { d: rect(SEAT_X(i), SEAT.top, SEAT.w, SEAT.h, 16), fill: 'paper', depth: 0.3 },
          { d: ellipse(SEAT_X(i) + SEAT.w / 2, SEAT.top + SEAT.h - 26, 16), fill: 'grey', depth: 0.2 },
        ]).flat(),
        { d: pill(BTN.x, BTN.y, BTN.w, BTN.h), fill: 'paper', depth: 0.3 },
        { d: BUTTON, fill: 'ok', depth: 0.3 },
      ],
    },
    ...Array.from({ length: SEATS }, (_, i) => player(i)),
    ...Array.from({ length: SEATS }, (_, i) => ready(i)),
    glow('root', [180, -170], 22, popIn(GO, DRAIN - 8)),
    glow('root', [-200, -60], 15, popIn(GO + 6, DRAIN - 2)),
  ],
}

export default multiplayerLobby
