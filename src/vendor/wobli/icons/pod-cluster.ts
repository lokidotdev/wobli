// Pod Cluster
import { poly } from '../engine.ts'
import { springTurn } from '../motions.ts'
import { EXT, FACE, LINE, checkBadge, glow, polar, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A cluster with seven empty hex slots in a honeycomb. One after another the pods spin up into them, the middle one first
// and then round the ring, each popping in with a twist that the spring turns square. When the last is up a check pops on
// the cluster's corner and a sparkle lands. After the hold the pods wind down the other way round and the check goes.
const SLOT_R = 44
const PITCH = 84 // centre to centre
const SLOTS: ReadonlyArray<Vec> = [[0, 0], ...Array.from({ length: 6 }, (_, i) => polar(i * 60 - 90 + 30, PITCH))]
const CLUSTER_R = 180

const FIRST = 12
const STEP = 8
const upAt = (i: number) => FIRST + i * STEP
const READY = upAt(SLOTS.length - 1) + 12
const CLEAR = 124 // the check goes
const downAt = (i: number) => CLEAR + 4 + (SLOTS.length - 1 - i) * 3

// a hexagon with points up and down, about c
const hex = ([cx, cy]: Vec, r: number, round = 6) =>
  poly(
    Array.from({ length: 6 }, (_, i): Vec => {
      const [x, y] = polar(i * 60 + 30, r)
      return [cx + x, cy + y]
    }),
    round,
  )

const pod = (c: Vec, i: number): Layer => ({
  parent: 'face',
  a: c,
  p: c,
  s: popScale(upAt(i), downAt(i)),
  r: springTurn(0, upAt(i), 0.6, -50),
  shapes: [
    { d: hex(c, SLOT_R - 4), fill: i ? 'main' : 'deep', depth: 0.7 },
    { d: hex(c, 16, 3), fill: 'white', depth: 0.3 },
  ],
})

const BADGE: Vec = [134, -150]

const podCluster: Icon = {
  name: 'pod-cluster',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [{ d: hex([0, 0], CLUSTER_R, 26), fill: 'tint', depth: 1 }, ...SLOTS.map((c): Shape => ({ d: hex(c, SLOT_R), fill: 'white', depth: 0.15 }))],
    },
    ...SLOTS.map(pod),
    { parent: 'face', a: BADGE, p: BADGE, s: popScale(READY, CLEAR), shapes: checkBadge(BADGE, 30) },
    glow('root', [-210, -150], 20, popIn(READY + 4, CLEAR - 8)),
    glow('root', [200, 90], 15, popIn(READY + 10, CLEAR - 2)),
  ],
}

export default podCluster
