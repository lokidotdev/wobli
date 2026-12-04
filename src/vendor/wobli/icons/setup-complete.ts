// Setup Complete
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, checkBadge, confetti, glow, hit, outIn, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'
import type { Bit } from '../parts.ts'

// A setup card with a ring of empty segments round a percent sign. The segments fill green one after another, all the way
// round; on the last the percent sign shrinks away, a check pops in its place, confetti bursts out and the card takes it.
// After a hold the confetti and the check go and the ring empties, last segment first.
const CARD = { x: -150, y: -170, w: 300, h: 330 }
const MID: Vec = [0, -24]
const R = 92
const N = 16
const FILL = 8 // the first segment fills
const STEP = 4
const DONE = FILL + N * STEP + 6 // the ring is full
const CLEAR = 128
const EMPTY = CLEAR + 4
const EMPTY_STEP = 1
const BITS: ReadonlyArray<Bit> = [
  [[-130, -70], 'gold', 40],
  [[122, -96], 'main', -30],
  [[-90, -128], 'hot', 70],
  [[60, -136], 'gold', -50],
  [[140, -16], 'hot', 25],
  [[-142, 10], 'main', -60],
]

// one segment of the ring at angle k, as its own turned layer so it can pop about its own middle
const segment = (k: number, fill: Shape['fill'], s?: Layer['s']): ReadonlyArray<Layer> => {
  const id = `seg${fill}${k}`
  const top: Vec = [MID[0], MID[1] - R]
  return [
    { id, parent: 'face', a: MID, p: MID, r: (k * 360) / N, shapes: [] },
    { parent: id, a: top, p: top, s, shapes: [{ d: pill(top[0] - 9, top[1] - 15, 18, 30), fill, depth: fill === 'grey' ? 0.15 : 0.4, line: fill === 'grey' ? 4 : LINE }] },
  ]
}

const setupComplete: Icon = {
  name: 'setup-complete',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 264], s: [96, 96], m: hit(DONE, [0, 7], 0.6), shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 30), fill: 'white', depth: 1 },
        { d: line([-60, CARD.y + CARD.h - 40], [60, CARD.y + CARD.h - 40]), line: 7, round: true },
      ],
    },
    ...Array.from({ length: N }, (_, k) => segment(k, 'grey')).flat(),
    ...Array.from({ length: N }, (_, k) => segment(k, 'ok', popScale(FILL + k * STEP, EMPTY + (N - 1 - k) * EMPTY_STEP))).flat(),
    // the percent sign: shrinks away as the ring completes, the check pops in its place
    {
      parent: 'face',
      a: MID,
      p: MID,
      m: outIn(DONE - 4, CLEAR + 14),
      shapes: [
        { d: line([MID[0] + 22, MID[1] - 30], [MID[0] - 22, MID[1] + 30]), line: 8, round: true },
        { d: ellipse(MID[0] - 18, MID[1] - 18, 11), line: 7 },
        { d: ellipse(MID[0] + 18, MID[1] + 18, 11), line: 7 },
      ],
    },
    { parent: 'face', a: MID, p: MID, s: popScale(DONE, CLEAR), shapes: checkBadge(MID, 46, 0.6) },
    ...confetti('root', [0, -30], BITS, DONE, CLEAR - 14),
    glow('root', [-170, -190], 20, popIn(DONE + 6, CLEAR - 16)),
    glow('root', [180, 90], 14, popIn(DONE + 12, CLEAR - 10)),
  ],
}

export default setupComplete
