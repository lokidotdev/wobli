// Smart Sprinkler
import { arc, ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, confetti, facePoint, glow, outAndBack, phoneBody, popIn, toggle } from '../parts.ts'
import type { Bit } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A phone lies in front of a square of lawn. The switch on the phone flips on, the sprinkler head rises out of the grass a
// beat later and its spray fans out in three arcs while drops are thrown over the lawn and burst. After the hold the switch
// flips off, the spray draws back in and the head sinks back into the grass.
const LAWN: Vec = [70, -30] // the lawn's centre, on the face
const PHONE: Vec = [-150, 84]
const HEAD = facePoint(...LAWN) // where the sprinkler stands, in the untilted root's space

const ON = 10 // the switch flips on
const ON_LEN = 10
const RISE = ON + ON_LEN // the head rises
const SPRAY = RISE + 10 // the arcs draw out
const OFF = 128 // the switch flips off
const STOP = OFF + 8 // the spray draws back
const SINK = STOP + 20 // the head sinks

const TOP: Vec = [HEAD[0], HEAD[1] - 62] // the nozzle, risen
const DROPS: ReadonlyArray<Bit> = [
  [[-110, -30], 'deep', 0],
  [[-70, -84], 'tint', 30],
  [[-16, -104], 'deep', 0],
  [[46, -94], 'tint', -30],
  [[96, -52], 'deep', 0],
  [[120, -6], 'tint', 20],
]

const tuft = (x: number, y: number): Shape => ({ d: line([x - 8, y], [x - 4, y - 12], [x, y], [x + 4, y - 14], [x + 8, y]), line: 4, round: true })

const spray = (r: number, i: number): Layer => ({
  parent: 'root',
  shapes: [{ d: arc(TOP[0], TOP[1] + 10, r, -168, -12), line: 5, round: true, trim: outAndBack(0, 1, SPRAY + i * 5, 14, STOP + (2 - i) * 3, 10) }],
})

const smartSprinkler: Icon = {
  name: 'smart-sprinkler',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 284], s: [94, 94], shapes: [] },
    {
      parent: 'root',
      tilt: FACE,
      p: facePoint(...LAWN),
      shapes: [
        { d: rect(-150, -120, 300, 240, 26), fill: 'ok', depth: 1, side: 'deep' },
        ...[[-90, -60], [60, -80], [-40, 60], [96, 40], [-110, 30], [20, 90]].map(([x, y]) => tuft(x, y)),
        { d: ellipse(0, 0, 26), fill: 'deep', depth: 0.2 },
      ],
    },
    // the sprinkler head: an upright post that rises out of its hole
    {
      parent: 'root',
      a: HEAD,
      p: HEAD,
      s: outAndBack<Vec>([100, 0], [100, 100], RISE, 12, SINK, 14),
      shapes: [
        { d: rect(HEAD[0] - 12, HEAD[1] - 56, 24, 56, 6), fill: 'grey', depth: 0.6 },
        { d: rect(HEAD[0] - 22, HEAD[1] - 72, 44, 20, 8), fill: 'white', depth: 0.6 },
      ],
    },
    ...[64, 100, 136].map(spray),
    ...confetti('root', TOP, DROPS, SPRAY + 6, SPRAY + 44),
    // the phone with its switch
    { id: 'phone', parent: 'root', tilt: FACE, p: facePoint(...PHONE), s: [64, 64], shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'white' }] },
    { parent: 'phone', shapes: [{ d: rect(-48, -96, 96, 96, 22), fill: 'ok', depth: 0.3 }, { d: ellipse(0, -48, 22), fill: 'white', line: 4 }] },
    ...toggle('phone', -41, 60, ON, ON_LEN, OFF),
    glow('root', [180, -190], 24, popIn(SPRAY + 16, OFF - 10)),
    glow('root', [-200, -60], 15, popIn(SPRAY + 22, OFF - 6)),
  ],
}

export default smartSprinkler
