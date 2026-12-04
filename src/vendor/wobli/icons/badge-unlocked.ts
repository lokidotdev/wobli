// Badge Unlocked
import { ellipse, line, poly, rect, star } from '../engine.ts'
import { OUT, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// An achievements card. A medal spins in out of nothing, a full turn that slows as it lands, and the card takes it; then a
// shine sweeps across the medal's face, and a second time a beat later. After a hold the medal shrinks away and its ribbon
// with it, ready to be won again.
const CARD = { x: -150, y: -170, w: 300, h: 330 }
const MEDAL: Vec = [0, -38]
const R = 76
const IN = 10 // the medal starts spinning in
const SPIN = 34
const LAND = IN + SPIN
const SHINES = [LAND + 10, LAND + 40]
const SWEEP = 18
const CLEAR = 130

const ribbon = ([x, y]: Vec): ReturnType<typeof poly>[] => [
  poly([[x - 52, y + 30], [x - 14, y + 44], [x - 34, y + 130], [x - 52, y + 112], [x - 74, y + 124]], 4),
  poly([[x + 52, y + 30], [x + 14, y + 44], [x + 34, y + 130], [x + 52, y + 112], [x + 74, y + 124]], 4),
]

const badgeUnlocked: Icon = {
  name: 'badge-unlocked',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 260], s: [98, 98], m: hit(LAND, [0, 7], 0.6), shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 30), fill: 'white', depth: 1 },
        { d: line([-70, CARD.y + CARD.h - 50], [70, CARD.y + CARD.h - 50]), line: 8, round: true },
        { d: line([-40, CARD.y + CARD.h - 26], [40, CARD.y + CARD.h - 26]), line: 5, round: true },
      ],
    },
    // the medal: spins in about its centre, slowing as it lands
    { id: 'badge', parent: 'face', a: MEDAL, p: MEDAL, s: popScale(IN, CLEAR), r: [[IN, -360, OUT], [LAND, 0]], shapes: [] },
    { parent: 'badge', shapes: ribbon(MEDAL).map((d, i) => ({ d, fill: i ? 'hot' : 'main', depth: 0.4 })) },
    { parent: 'badge', shapes: [{ d: star(MEDAL[0], MEDAL[1], R, 0.86, 12, 4), fill: 'gold', depth: 0.8 }] },
    { id: 'disc', parent: 'badge', shapes: [{ d: ellipse(MEDAL[0], MEDAL[1], R * 0.66), fill: 'white', depth: 0.3 }] },
    { parent: 'badge', shapes: [{ d: star(MEDAL[0], MEDAL[1] + 2, R * 0.38, 0.48, 5, 3), fill: 'gold', depth: 0.4 }] },
    // the shine: a pale band sweeping across the disc, clipped to it
    ...SHINES.map((t) => ({
      parent: 'badge',
      clip: 'disc',
      p: [[t, [-R * 1.6, 0], SNAP], [t + SWEEP, [R * 1.6, 0]]] as const,
      ip: t,
      op: t + SWEEP + 1,
      shapes: [{ d: poly([[MEDAL[0] - 14, MEDAL[1] - R], [MEDAL[0] + 10, MEDAL[1] - R], [MEDAL[0] + 14, MEDAL[1] + R], [MEDAL[0] - 10, MEDAL[1] + R]], 2), fill: 'tint' as const, line: false as const }],
    })),
    glow('root', [-170, -180], 22, popIn(LAND + 4, CLEAR - 16)),
    glow('root', [170, -110], 15, popIn(LAND + 10, CLEAR - 10)),
    glow('root', [-170, 60], 12, popIn(LAND + 16, CLEAR - 4)),
  ],
}

export default badgeUnlocked
