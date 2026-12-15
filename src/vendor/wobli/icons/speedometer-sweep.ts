// Speedometer Sweep
import { at, ellipse, line, poly, rect } from '../engine.ts'
import { IN, springTurn } from '../motions.ts'
import { EXT, FACE, LINE, arcBand, glow, numeral, polar, popIn, sector } from '../parts.ts'
import type { Icon, Key, Shape, Track } from '../engine.ts'

// The needle rests at the bottom of the dial. It is floored: the needle sweeps up the scale with the coloured band filling
// behind it, overshoots past the mark and settles on the spring, the readout counting along. A sparkle lands as it settles.
// After the hold it eases back down to rest, the band and the count going with it.
const REST = 150 // the needle at rest, degrees clockwise from three o'clock
const SCALE = 240 // the scale runs from REST round the top to REST + SCALE
const TOP = 150 // degrees of sweep it settles at
const MAX = 99 // the reading at the end of the scale
const REV = 14 // the needle starts up
const SETTLED = REV + 60
const BACK = 128 // it eases back down
const BACK_LEN = 36

const SWEEP: Track<number> = [...springTurn(TOP, REV, 0.8), [BACK, TOP, IN], [BACK + BACK_LEN, 0]]
// the band behind the needle, a filled ring segment so it keeps its weight at any outline, keyed every other frame off the
// needle so it stays on it
const band = (v: number) => arcBand([0, 0], 68, 88, REST, REST + Math.max(v, 1))
const FILL: Track<string> = Array.from({ length: 91 }, (_, i): Key<string> => [i * 2, band(at(SWEEP, i * 2))])

// the readout, flipped on each frame the needle's reading changes
const reading = (f: number) => Math.max(0, Math.min(MAX, Math.round((at(SWEEP, f) / SCALE) * MAX)))
const FLIPS = Array.from({ length: 180 }, (_, f) => f).filter((f) => f === 0 || reading(f) !== reading(f - 1))
const DIGIT = { y: 58, w: 18, h: 30 }
const digitTrack = (x: number, place: (n: number) => number): Track<string> => {
  const keys = FLIPS.map((f): Key<string> => [f, numeral(place(reading(f)), x, DIGIT.y, DIGIT.w, DIGIT.h), 0])
  return keys.filter((k, i) => i === 0 || k[1] !== keys[i - 1][1])
}

const TICKS: ReadonlyArray<Shape> = Array.from({ length: 9 }, (_, i): Shape => {
  const deg = REST + (i * SCALE) / 8
  return { d: line(polar(deg, i % 2 ? 98 : 90), polar(deg, 108)), line: 5, round: true }
})

const speedometerSweep: Icon = {
  name: 'speedometer-sweep',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 256], shapes: [] },
    {
      id: 'dial',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: ellipse(0, 0, 148), fill: 'deep', depth: 1 },
        { d: ellipse(0, 0, 128), fill: 'white', depth: 0.3 },
        { d: sector(68, 88, REST, REST + SCALE), fill: 'grey', depth: 0.2 },
        { d: sector(68, 88, REST + SCALE - 54, REST + SCALE), fill: 'main', depth: 0.2 },
        ...TICKS,
        { d: rect(-30, DIGIT.y - 10, 60, DIGIT.h + 20, 10), fill: 'paper', depth: 0.2 },
        { d: digitTrack(-23, (n) => Math.floor(n / 10)), line: 6 },
        { d: digitTrack(5, (n) => n % 10), line: 6 },
      ],
    },
    // the band fills behind the needle
    { parent: 'dial', shapes: [{ d: FILL, fill: 'ok', depth: 0.2 }] },
    {
      parent: 'dial',
      r: SWEEP,
      shapes: [
        { d: poly([polar(REST - 90, 9), polar(REST, 112), polar(REST + 90, 9), polar(REST + 180, 22)], [4, 3, 4, 6]), fill: 'gold', depth: 0.6 },
        { d: ellipse(0, 0, 20), fill: 'white', depth: 0.8 },
      ],
    },
    glow('root', [150, -170], 22, popIn(SETTLED, BACK - 6)),
    glow('root', [-170, -120], 15, popIn(SETTLED + 6, BACK)),
  ],
}

export default speedometerSweep
