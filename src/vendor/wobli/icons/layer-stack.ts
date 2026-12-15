// Layer Stack
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, popIn } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// Three design layers lie stacked: the canvas, an image and the text with its button on top. The top one lifts away first and
// the canvas drops away below a beat behind, spreading the stack apart so each layer reads on its own, and a sparkle lands.
// After the hold they close back in, the canvas first and the top last, and the canvas takes the hit as the stack closes.
const PLATE = { x: -128, y: -70, w: 256, h: 140, r: 22 }
const GAP = 14 // the stack's spacing at rest
const SPREAD = 108 // its spacing pulled apart
const SPLIT = 14 // the top layer lifts
const LAG = 5 // each layer below it follows this much later
const SPLIT_LEN = 24
const RESTACK = 116 // the canvas starts back; the top follows
const RESTACK_LEN = 18
const LANDED = RESTACK + LAG + RESTACK_LEN // the top lands: the canvas takes the hit

const plate = (fill: Shape['fill']): Shape => ({ d: rect(PLATE.x, PLATE.y, PLATE.w, PLATE.h, PLATE.r), fill, depth: 0.5 })

// back to front: the canvas with its dot grid, the image, the text and button
const CONTENT: ReadonlyArray<ReadonlyArray<Shape>> = [
  [
    plate('deep'),
    ...Array.from({ length: 15 }, (_, i): Shape => ({ d: ellipse(-84 + (i % 5) * 42, -40 + Math.floor(i / 5) * 40, 5), fill: 'white', line: false })),
  ],
  [
    plate('white'),
    { d: rect(-100, -52, 200, 104, 14), fill: 'tint', depth: 0.2 },
    { d: poly([[-84, 40], [-26, -12], [10, 20], [38, 0], [84, 40]], [4, 6, 4, 6, 4]), fill: 'main', depth: 0.2 },
    { d: ellipse(52, -26, 14), fill: 'gold', depth: 0.2 },
  ],
  [
    plate('main'),
    { d: line([-96, -40], [30, -40]), line: 12, round: true },
    { d: line([-96, -12], [70, -12]), line: 5, round: true },
    { d: line([-96, 8], [40, 8]), line: 5, round: true },
    { d: pill(-96, 26, 110, 30), fill: 'white', depth: 0.4 },
  ],
]

const sheet = (i: number): Layer => {
  // the middle layer stays put: the top lifts away from it and the canvas drops away below
  const rest: Vec = [0, (1 - i) * GAP]
  const out: Vec = [0, (1 - i) * SPREAD]
  const lag = i === 2 ? 0 : LAG
  return {
    parent: 'root',
    tilt: FACE,
    p: outAndBack(rest, out, SPLIT + lag, SPLIT_LEN, RESTACK + (i === 2 ? LAG : 0), RESTACK_LEN),
    m: i ? [] : hit(LANDED, [0, 6], 0.6),
    shapes: CONTENT[i],
  }
}

const layerStack: Icon = {
  name: 'layer-stack',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 266], s: [94, 94], shapes: [] },
    ...CONTENT.map((_, i) => sheet(i)),
    glow('root', [-196, -170], 22, popIn(SPLIT + SPLIT_LEN + 6, RESTACK - 8)),
    glow('root', [196, -60], 15, popIn(SPLIT + SPLIT_LEN + 12, RESTACK - 2)),
  ],
}

export default layerStack
