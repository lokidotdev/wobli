// Region Failover
import { ellipse, line, rect } from '../engine.ts'
import { EASY, twinkle } from '../motions.ts'
import { EXT, LINE, checkBadge, crossBadge, glow, hit, popIn, popScale, serverBox } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// Traffic runs from the globe to region A in a steady stream of dots. Region A goes down: it jolts and a red cross pops
// on it, and from the next dot on the stream swings over to region B, which lights a check as it takes the load. After a
// while region A comes back, its cross pops away, B's check goes, and the stream returns to A where it started.
const GLOBE: Vec = [-176, 0]
const GLOBE_R = 52
const REGIONS: ReadonlyArray<Vec> = [
  [120, -96],
  [120, 104],
]
const REGION = { w: 176, h: 150 }
const DOOR = (i: number): Vec => [REGIONS[i][0] - REGION.w / 2 - 6, REGIONS[i][1]]
const MOUTH = (i: number): Vec => {
  const [dx, dy] = [DOOR(i)[0] - GLOBE[0], DOOR(i)[1] - GLOBE[1]]
  const k = (GLOBE_R + 6) / Math.hypot(dx, dy)
  return [GLOBE[0] + dx * k, GLOBE[1] + dy * k]
}

const EVERY = 10 // a dot leaves the globe this often
const TRIP = 16
const FAIL = 40 // region A goes down
const SWITCH = FAIL + 6 // dots leaving from here on go to B
const RECOVER = 122 // region A is back
const DOTS = Array.from({ length: 16 }, (_, k) => 4 + k * EVERY) // the last lands well before the loop ends
const regionFor = (t: number) => (t >= SWITCH && t < RECOVER ? 1 : 0)

const dot = (t: number): Layer => {
  const i = regionFor(t)
  const path: Track<Vec> = [[t, MOUTH(i), EASY], [t + TRIP, DOOR(i)]]
  return { parent: 'root', p: path, s: twinkle(t - 3).s, ip: t - 3, op: t + TRIP + 1, shapes: [{ d: ellipse(0, 0, 12), fill: 'gold', depth: 0.5 }] }
}

const region = (i: number): ReadonlyArray<Layer> => {
  const [x, y] = REGIONS[i]
  const id = `region${i}`
  return [
    { id, parent: 'root', a: [x, y + REGION.h / 2], p: [x, y + REGION.h / 2], m: i ? [] : [hit(FAIL, [8, 0], 0.7)], shapes: [{ d: rect(x - REGION.w / 2, y - REGION.h / 2, REGION.w, REGION.h, 26), fill: i ? 'tint' : 'white', depth: 1 }] },
    ...[-30, 30].map((dy): Layer => ({ parent: id, p: [x, y + dy], shapes: serverBox(124, 46, i ? 'ok' : 'main') })),
  ]
}

const BADGE = (i: number): Vec => [REGIONS[i][0] + REGION.w / 2 - 6, REGIONS[i][1] - REGION.h / 2 + 4]

const regionFailover: Icon = {
  name: 'region-failover',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [88, 88], shapes: [] },
    { parent: 'root', shapes: REGIONS.map((_, i): Shape => ({ d: line(MOUTH(i), DOOR(i)), line: 5 })) },
    {
      parent: 'root',
      shapes: [
        { d: ellipse(GLOBE[0], GLOBE[1], GLOBE_R), fill: 'deep', depth: 1 },
        { d: line([GLOBE[0] - GLOBE_R, GLOBE[1]], [GLOBE[0] + GLOBE_R, GLOBE[1]]), line: 4 },
        { d: ellipse(GLOBE[0], GLOBE[1], GLOBE_R * 0.45, GLOBE_R), line: 4 },
      ],
    },
    ...region(0),
    ...region(1),
    ...DOTS.map(dot),
    { parent: 'root', a: BADGE(0), p: BADGE(0), s: popScale(FAIL, RECOVER), shapes: crossBadge(BADGE(0), 30) },
    { parent: 'root', a: BADGE(1), p: BADGE(1), s: popScale(SWITCH + TRIP, RECOVER + 4), shapes: checkBadge(BADGE(1), 30) },
    glow('root', [-200, -150], 18, popIn(SWITCH + TRIP + 4, RECOVER - 8)),
    glow('root', [-90, 160], 13, popIn(SWITCH + TRIP + 10, RECOVER - 2)),
  ],
}

export default regionFailover
