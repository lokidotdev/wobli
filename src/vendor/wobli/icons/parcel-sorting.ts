// Parcel Sorting
import { ellipse, rect } from '../engine.ts'
import { DROP, EASY } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A sorting line: a belt runs across the top and three coloured bins wait in a row beneath it. Parcels come along the belt one
// at a time, each stopping over the bin of its own colour and dropping into it; the bin takes the hit, and a sparkle lands with
// the last. After the hold the parcels pop out of the bins and the line is empty again.
const BELT = { x: -190, y: -70, w: 380, h: 30 }
const BIN_Y = 110 // the bins' floor
const BINS: ReadonlyArray<readonly [number, Shape['fill']]> = [
  [-118, 'hot'],
  [0, 'main'],
  [118, 'gold'],
] // each bin's middle and colour
const PARCELS = [2, 0, 1] // which bin each parcel goes to, in order
const ENTER = [6, 24, 42] // each parcel pops on at the belt's start
const RIDE_PER = 0.07 // frames per unit along the belt
const FALL = 12
const START_X = BELT.x + 34
const ON_BELT = BELT.y // a parcel's bottom while riding
const IN_BIN = BIN_Y - 26 // and once in its bin
const ride = (i: number) => Math.round((BINS[PARCELS[i]][0] - START_X) * RIDE_PER)
const LANDED = ENTER.map((t, i) => t + 6 + ride(i) + FALL)
const CLEAR = 136

const parcel = (i: number): Layer => {
  const x = BINS[PARCELS[i]][0]
  const t = ENTER[i] + 6
  const p: Track<Vec> = [[0, [START_X, ON_BELT]], [t, [START_X, ON_BELT], EASY], [t + ride(i), [x, ON_BELT], DROP], [t + ride(i) + FALL, [x, IN_BIN]]]
  return {
    parent: 'line',
    p,
    s: popScale(ENTER[i], CLEAR + i * 4),
    shapes: [
      { d: rect(-28, -48, 56, 48, 8), fill: BINS[PARCELS[i]][1], depth: 0.6 },
      { d: rect(-7, -48, 14, 48, 2), fill: 'paper', depth: 0.1 },
    ],
  }
}

// each bin: its back wall before the parcels, its front after, so a parcel sits down inside it
const binBack = ([x, fill]: readonly [number, Shape['fill']]): Shape => ({ d: rect(x - 50, BIN_Y - 70, 100, 70, 12), fill, depth: 0.3 })
const binFront = (k: number): Layer => {
  const [x, fill] = BINS[k]
  const i = PARCELS.indexOf(k)
  return { parent: 'line', a: [x, BIN_Y], p: [x, BIN_Y], m: hit(LANDED[i], [0, 6], 0.5), shapes: [{ d: rect(x - 54, BIN_Y - 34, 108, 40, 12), fill, depth: 0.8 }] }
}

const parcelSorting: Icon = {
  name: 'parcel-sorting',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 250], s: [96, 96], shapes: [] },
    {
      id: 'line',
      parent: 'root',
      tilt: FACE,
      shapes: [
        ...BINS.map(binBack),
        { d: rect(BELT.x, BELT.y, BELT.w, BELT.h, BELT.h / 2), fill: 'deep', depth: 1 },
        ...Array.from({ length: 9 }, (_, k): Shape => ({ d: ellipse(BELT.x + 26 + k * 41, BELT.y + BELT.h / 2, 6), fill: 'grey' })),
      ],
    },
    ...[0, 1, 2].map(parcel),
    ...[0, 1, 2].map(binFront),
    glow('root', [200, -200], 22, popIn(Math.max(...LANDED) + 2, CLEAR - 8)),
    glow('root', [-210, -150], 15, popIn(Math.max(...LANDED) + 8, CLEAR - 2)),
  ],
}

export default parcelSorting
