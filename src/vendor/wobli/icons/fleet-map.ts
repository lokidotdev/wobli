// Fleet Map
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, hit, mapPin, popIn } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A dispatch map with two delivery routes, each with a truck marker at its depot and a pin at its drop-off. Both trucks set off
// along their roads, turning each corner, and arrive at their pins, which take the hit, with a sparkle. After the hold they
// drive back along the same roads to their depots.
const ROUTES: ReadonlyArray<ReadonlyArray<Vec>> = [
  [[-140, 90], [-40, 90], [-40, -10], [70, -10], [70, -76]],
  [[-140, -100], [-90, -100], [-90, 40], [130, 40]],
]
const COLORS: ReadonlyArray<Shape['fill']> = ['main', 'hot']
const GO = [10, 18] // each truck sets off
const DRIVE = 54 // frames to drive the whole route
const BACK = 124 // the trucks head home
const BACK_LEN = 40

const lengths = (r: ReadonlyArray<Vec>) => r.slice(1).map((p, i) => Math.hypot(p[0] - r[i][0], p[1] - r[i][1]))
// a track through the route's corners at an even speed, out and then back
const drive = (r: ReadonlyArray<Vec>, go: number): Track<Vec> => {
  const ls = lengths(r)
  const total = ls.reduce((a, b) => a + b, 0)
  const at = (len: number, i: number) => ls.slice(0, i).reduce((a, b) => a + b, 0) / total * len
  const out = r.map((p, i): Key<Vec> => [go + at(DRIVE, i), p])
  const back = [...r].reverse().map((p, i): Key<Vec> => [BACK + go - GO[0] + BACK_LEN - at(BACK_LEN, r.length - 1 - i), p])
  return [...out, ...back]
}

const truck = (k: number): Layer => ({
  parent: 'map',
  p: drive(ROUTES[k], GO[k]),
  shapes: [
    { d: rect(-24, -24, 48, 48, 14), fill: COLORS[k], depth: 0.7 },
    { d: rect(-15, -9, 18, 14, 2), fill: 'white' },
    { d: rect(3, -4, 11, 9, 2), fill: 'white' },
    { d: ellipse(-8, 9, 4), fill: 'white' },
    { d: ellipse(8, 9, 4), fill: 'white' },
  ],
})

const pin = (k: number): Layer => {
  const end = ROUTES[k][ROUTES[k].length - 1]
  return { parent: 'map', a: end, p: end, m: hit(GO[k] + DRIVE, [0, -10], 0.5), shapes: [{ d: mapPin(end[0], end[1] - 22, 0.26), fill: COLORS[k], depth: 0.5 }] }
}

const fleetMap: Icon = {
  name: 'fleet-map',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 270], s: [96, 96], shapes: [] },
    {
      id: 'map',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-190, -160, 380, 300, 26), fill: 'paper', depth: 1 },
        { d: rect(-170, -140, 70, 60, 10), fill: 'tint' },
        { d: rect(10, 70, 150, 54, 10), fill: 'tint' },
        { d: rect(110, -140, 60, 140, 10), fill: 'tint' },
        ...ROUTES.map((r): Shape => ({ d: line(...r), line: 10, round: true })),
      ],
    },
    ...[0, 1].map(pin),
    ...[0, 1].map(truck),
    glow('root', [200, -200], 22, popIn(GO[1] + DRIVE + 4, BACK - 8)),
    glow('root', [-220, -60], 15, popIn(GO[1] + DRIVE + 10, BACK - 2)),
  ],
}

export default fleetMap
