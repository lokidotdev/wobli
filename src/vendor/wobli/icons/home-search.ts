// Home Search
import { ellipse, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, facePoint, glow, hit, mapPin, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A neighbourhood map with streets, a park and a river. House pins pop up out of it one after another, each growing from its
// tip with a pop, the map answering each; the last, the match, stands taller in the main colour, and a sparkle lands with it.
// After the hold the pins shrink back into the map, last up first down.
const PINS: ReadonlyArray<readonly [Vec, number, Shape['fill']]> = [
  [[-80, -52], 0.36, 'deep'],
  [[78, -78], 0.36, 'deep'],
  [[-30, 74], 0.36, 'deep'],
  [[64, 40], 0.5, 'main'], // the match
]
const RISE = 12 // the first pin pops up
const RISE_GAP = 10
const MATCH = RISE + RISE_GAP * (PINS.length - 1) // the match pops up
const SINK = 134 // the pins shrink back, last first
const SINK_GAP = 4

// a house pin: the teardrop, a white disc in its head, a little house on the disc
const housePin = ([x, y]: Vec, k: number, fill: Shape['fill']): ReadonlyArray<Shape> => {
  const [hx, hy] = [x, y - 160 * k] // the head's centre
  const h = 44 * k
  return [
    { d: mapPin(x, y, k), fill, depth: 0.7 },
    { d: ellipse(hx, hy, 58 * k), fill: 'white', depth: 0.3 },
    { d: poly([[hx - h * 0.8, hy], [hx, hy - h * 0.8], [hx + h * 0.8, hy], [hx + h * 0.55, hy], [hx + h * 0.55, hy + h * 0.7], [hx - h * 0.55, hy + h * 0.7], [hx - h * 0.55, hy]], 2), fill: fill === 'main' ? 'main' : 'gold' },
  ]
}

const pin = ([spot, k, fill]: (typeof PINS)[number], i: number): Layer => {
  const tip = facePoint(...spot)
  return {
    parent: 'root',
    a: tip,
    p: tip,
    s: popScale(RISE + i * RISE_GAP, SINK + (PINS.length - 1 - i) * SINK_GAP),
    shapes: housePin(tip, k, fill),
  }
}

const homeSearch: Icon = {
  name: 'home-search',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 296], m: PINS.map((_, i) => hit(RISE + i * RISE_GAP + 4, [0, 3 + i], 0.5)), shapes: [] },
    { id: 'map', parent: 'root', tilt: FACE, shapes: [{ d: rect(-160, -150, 320, 300, 28), fill: 'white', depth: 1 }] },
    {
      parent: 'root',
      tilt: FACE,
      clip: 'map',
      shapes: [
        { d: 'M-170 120C-90 90 -60 150 20 110C90 76 120 120 170 96L170 140L-170 160Z', fill: 'tint', line: 4, depth: 0.2 },
        { d: rect(-170, -20, 340, 24), fill: 'paper', line: 4, depth: 0.2 },
        { d: rect(10, -160, 24, 260), fill: 'paper', line: 4, depth: 0.2 },
        { d: rect(-130, -124, 100, 70, 12), fill: 'ok', line: 4, depth: 0.35 },
        { d: rect(60, 22, 76, 50, 10), fill: 'grey', line: 4, depth: 0.3 },
        { d: rect(-128, 26, 90, 50, 10), fill: 'grey', line: 4, depth: 0.3 },
      ],
    },
    ...PINS.map(pin),
    glow('root', [150, -190], 22, popIn(MATCH + 4, SINK - 8)),
    glow('root', [-190, -110], 15, popIn(MATCH + 10, SINK - 2)),
  ],
}

export default homeSearch
