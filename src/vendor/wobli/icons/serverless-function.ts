// Serverless Function
import { line, poly, rect } from '../engine.ts'
import { SNAP, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Track, Vec } from '../engine.ts'

// A function block sits idle with a lambda on its face. A lightning bolt drops in from above and strikes it; the block
// takes the hit, its face flashes gold, and three results shoot out of its right side in a row. It happens three
// times, each strike a beat after the last settles, then a sparkle lands. The block cools back to its idle colour on the hold.
const BLOCK = { x: -110, y: -96, w: 196, h: 196 }
const BOLT_FROM: Vec = [-12, -250]
const BOLT_AT: Vec = [-12, -150]
const STRIKES = [14, 56, 98]
const DROP = 10
const OUTS = 3

// the bolt falls from above, strikes the block's top and is gone on the frame it lands
const bolt = (t: number): Layer => ({
  parent: 'face',
  p: [[t - DROP, BOLT_FROM, SNAP], [t, BOLT_AT]],
  ip: t - DROP,
  op: t + 3,
  shapes: [{ d: poly([[10, -60], [-26, 6], [0, 6], [-12, 60], [30, -14], [4, -14], [16, -60]], 4), fill: 'gold', depth: 0.6 }],
})

// a result flies out of the right side and is gone before it reaches the edge
const result = (t: number, k: number): Layer => {
  const y = -50 + k * 50
  const start = t + 4 + k * 4
  return {
    parent: 'face',
    p: [[start, [BLOCK.x + BLOCK.w, y], SNAP], [start + 16, [BLOCK.x + BLOCK.w + 130, y]]],
    s: twinkle(start - 2).s,
    ip: start - 2,
    op: start + 17,
    shapes: [{ d: rect(-22, -15, 44, 30, 15), fill: k === 1 ? 'ok' : 'tint', depth: 0.4 }],
  }
}

// the face flashes gold: a gold panel pops up over it on each strike and shrinks away
const FLASH: Track<Vec> = STRIKES.flatMap((t) => outAndBack<Vec>([0, 0], [100, 100], t, 4, t + 10, 10))
const CENTRE: Vec = [BLOCK.x + BLOCK.w / 2, BLOCK.y + BLOCK.h / 2]
const LAST = STRIKES[STRIKES.length - 1] + 30

const serverlessFunction: Icon = {
  name: 'serverless-function',
  frames: 180,
  still: STRIKES[1] + 12,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [232, 280], s: [92, 92], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    {
      id: 'block',
      parent: 'face',
      a: [BLOCK.x + BLOCK.w / 2, BLOCK.y + BLOCK.h],
      m: STRIKES.map((t) => hit(t, [6, -8], 0.6)),
      shapes: [
        { d: rect(BLOCK.x, BLOCK.y, BLOCK.w, BLOCK.h, 34), fill: 'main', depth: 1.4 },
      ],
    },
    { parent: 'block', a: CENTRE, p: CENTRE, s: FLASH, shapes: [{ d: rect(BLOCK.x + 14, BLOCK.y + 14, BLOCK.w - 28, BLOCK.h - 28, 24), fill: 'gold' }] },
    // the lambda, about the block's middle
    {
      parent: 'block',
      p: CENTRE,
      shapes: [
        { d: line([-40, -50], [-20, -50], [40, 50]), line: 13, round: true },
        { d: line([8, 2], [-34, 50]), line: 13, round: true },
      ],
    },
    ...STRIKES.map(bolt),
    ...STRIKES.flatMap((t) => Array.from({ length: OUTS }, (_, k) => result(t, k))),
    glow('root', [-200, -200], 20, popIn(LAST, 156)),
    glow('root', [210, -170], 14, popIn(LAST + 4, 160)),
  ],
}

export default serverlessFunction
