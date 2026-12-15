// Load Balancer
import { ellipse, line, poly } from '../engine.ts'
import { SNAP, twinkle } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, polar, popIn, serverBox } from '../parts.ts'
import type { Icon, Key, Layer, Motion, Shape, Track, Vec } from '../engine.ts'

// Requests come in one at a time from the left. Each one runs into the balancer, which gives a small pulse as it passes it
// on, and the balancer deals them to its three servers in turn, top, middle, bottom, round and round; each server takes the
// hit as its request lands. After the sixth, a sparkle lands, and the hold is quiet until traffic comes again.
const ENTRY: Vec = [-262, 0]
const HUB: Vec = [-150, 0]
const HUB_R = 52
const SERVERS: ReadonlyArray<Vec> = [
  [120, -104],
  [120, 0],
  [120, 104],
]
const SERVER = { w: 132, h: 50 }
const DOCK = (i: number): Vec => [SERVERS[i][0] - SERVER.w / 2 - 8, SERVERS[i][1]]

const FIRST = 10 // the first request appears
const EVERY = 14 // then one this often
const IN_LEN = 10 // entry to the balancer
const OUT_LEN = 14 // the balancer to a server
const REQUESTS = 6
const startAt = (k: number) => FIRST + k * EVERY
const passAt = (k: number) => startAt(k) + IN_LEN
const landAt = (k: number) => passAt(k) + OUT_LEN
const LAST = landAt(REQUESTS - 1)

const request = (k: number): Layer => {
  const to = DOCK(k % SERVERS.length)
  const path: Track<Vec> = [[startAt(k), ENTRY, SNAP], [passAt(k), HUB, SNAP], [landAt(k), to]]
  // pops in at the entry, and is gone the frame it docks with its server
  return { parent: 'face', p: path, s: twinkle(startAt(k) - 4).s, op: landAt(k) + 1, shapes: [{ d: ellipse(0, 0, 13), fill: 'gold', depth: 0.5 }] }
}

// the balancer pulses each time it passes one on
const PULSE: Track<Vec> = Array.from({ length: REQUESTS }, (_, k) => outAndBack<Vec>([100, 100], [110, 110], passAt(k) - 3, 4, passAt(k) + 1, 6)).flat() as Array<Key<Vec>>

const server = (i: number): Layer => {
  const knocks: ReadonlyArray<Motion> = Array.from({ length: REQUESTS }, (_, k) => k)
    .filter((k) => k % SERVERS.length === i)
    .map((k) => hit(landAt(k), [5, 1], 0.5))
  return { parent: 'face', p: SERVERS[i], m: knocks, shapes: serverBox(SERVER.w, SERVER.h) }
}

const HEX = poly(
  Array.from({ length: 6 }, (_, i): Vec => {
    const [x, y] = polar(i * 60 + 30, HUB_R)
    return [HUB[0] + x, HUB[1] + y]
  }),
  8,
)

const loadBalancer: Icon = {
  name: 'load-balancer',
  frames: 180,
  still: 112,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 256], s: [90, 90], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: line(ENTRY, [HUB[0] - HUB_R, 0]), line: 5 },
        ...SERVERS.map((_, i): Shape => ({ d: line([HUB[0] + HUB_R - 6, HUB[1]], DOCK(i)), line: 5 })),
      ],
    },
    ...SERVERS.map((_, i) => server(i)),
    ...Array.from({ length: REQUESTS }, (_, k) => request(k)),
    {
      parent: 'face',
      a: HUB,
      p: HUB,
      s: PULSE,
      shapes: [
        { d: HEX, fill: 'main', depth: 0.8 },
        { d: line([HUB[0] - 22, HUB[1]], [HUB[0] - 2, HUB[1]], [HUB[0] + 20, HUB[1] - 18]), line: 6, round: true },
        { d: line([HUB[0] - 2, HUB[1]], [HUB[0] + 22, HUB[1]]), line: 6, round: true },
        { d: line([HUB[0] - 2, HUB[1]], [HUB[0] + 20, HUB[1] + 18]), line: 6, round: true },
      ],
    },
    glow('root', [-220, -170], 20, popIn(LAST + 4, 140)),
    glow('root', [196, -186], 14, popIn(LAST + 10, 146)),
  ],
}

export default loadBalancer
