// Meeting Notes
import { arc, ellipse, line, pill, rect } from '../engine.ts'
import { IN, POP, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A mic stands beside a notes card. It pulses, and a sound wave leaves it and flies to the card, shrinking into a bullet
// point there as that line of notes writes itself out; three times over. After a hold the notes erase, last line first, and
// the bullets shrink away.
const HEAD: Vec = [-150, -46] // the mic capsule's centre
const WAVE_R = 58
const CARD = { x: -50, y: -124, w: 222, h: 248 }
const ROWS = [-50, 4, 58] // each bullet row's centre line
const BULLET_X = CARD.x + 30
const LINE_END = [CARD.x + CARD.w - 26, CARD.x + CARD.w - 56, CARD.x + CARD.w - 40]
const EMIT = 8 // the first wave leaves
const STEP = 18
const FLY = 18
const CLEAR = 126 // the last line starts to erase
const emit = (k: number) => EMIT + k * STEP
const land = (k: number) => emit(k) + FLY
const erase = (k: number) => CLEAR + (ROWS.length - 1 - k) * 6

// a wave: an arc on the right of the capsule, flying from there to the bullet, shrinking into it on arrival
const wave = (k: number): Layer => {
  const from: Vec = [HEAD[0] + WAVE_R, HEAD[1]]
  const to: Vec = [BULLET_X, ROWS[k]]
  return {
    parent: 'face',
    a: from,
    p: [[emit(k), from, SOFT], [land(k), to]],
    ip: emit(k),
    op: land(k) + 8,
    s: [[emit(k), [0, 0], POP], [emit(k) + 6, [100, 100], 0], [land(k) - 6, [100, 100], IN], [land(k) + 2, [0, 0]]],
    shapes: [{ d: arc(HEAD[0], HEAD[1], WAVE_R, -40, 40), line: 8, round: true }],
  }
}

const pulse: Track<Vec> = ROWS.flatMap((_, k) => outAndBack<Vec>([100, 100], [110, 110], emit(k) - 4, 4, emit(k), 8))

const meetingNotes: Icon = {
  name: 'meeting-notes',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 260], s: [98, 98], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: line([CARD.x + 26, CARD.y + 36], [CARD.x + 120, CARD.y + 36]), line: 7, round: true },
        // the mic's stand: yoke, stem and base
        { d: arc(HEAD[0], HEAD[1] + 14, 54, 20, 160), line: 8, round: true },
        { d: line([HEAD[0], HEAD[1] + 68], [HEAD[0], HEAD[1] + 130]), line: 9 },
        { d: pill(HEAD[0] - 50, HEAD[1] + 124, 100, 26), fill: 'deep', depth: 0.6 },
      ],
    },
    // the capsule: pulses as each wave leaves
    {
      parent: 'face',
      a: HEAD,
      p: HEAD,
      m: { s: pulse },
      shapes: [
        { d: pill(HEAD[0] - 36, HEAD[1] - 66, 72, 124), fill: 'main', depth: 0.8 },
        ...[-26, 0, 26].map((dy): Shape => ({ d: line([HEAD[0] - 16, HEAD[1] + dy - 8], [HEAD[0] + 16, HEAD[1] + dy - 8]), line: 5, round: true })),
      ],
    },
    ...ROWS.map((_, k) => wave(k)),
    // the notes: each bullet pops as its wave lands, its line writes out after it
    ...ROWS.flatMap((y, k): Layer[] => [
      { parent: 'face', a: [BULLET_X, y], p: [BULLET_X, y], s: popScale(land(k) - 2, erase(k) + 8), shapes: [{ d: ellipse(BULLET_X, y, 9), fill: 'gold', depth: 0.4 }] },
      { parent: 'face', shapes: [{ d: line([BULLET_X + 24, y], [LINE_END[k], y]), line: 7, round: true, trim: outAndBack(0, 1, land(k) + 2, 16, erase(k), 12) }] },
    ]),
    glow('root', [-176, -150], 20, popIn(land(2) + 8, CLEAR - 16)),
    glow('root', [176, -150], 14, popIn(land(2) + 14, CLEAR - 10)),
  ],
}

export default meetingNotes
