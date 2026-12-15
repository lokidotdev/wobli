// Push Campaign
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, facePoint, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Vec } from '../engine.ts'

// Three phones lie in a row. A send button above them sinks under a tap, and the same banner drops onto each phone in turn,
// unfolding from the top of its screen, each phone buzzing on the frame its banner lands, with a badge popping on the last.
// After the hold the banners fold back up into the tops of the screens, last first.
const PHONES: ReadonlyArray<Vec> = [[-170, 30], [0, 30], [170, 30]] // each phone's centre, on the face
const BANNER: Vec = [0, -116] // where the banner hangs from, on each screen
const SEND: Vec = [0, -200]

const TAP = 8 // the send button sinks
const FIRST = TAP + 10 // the first banner drops
const GAP = 10
const LANDS = (i: number) => FIRST + i * GAP + 8
const FOLD = 130 // the banners fold up, last first
const FOLD_GAP = 5

const phone = (c: Vec, i: number): ReadonlyArray<Layer> => {
  const id = `phone${i}`
  return [
    { id, parent: 'root', tilt: FACE, p: facePoint(...c), s: [70, 70], m: buzz(LANDS(i), 3), shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'tint' }] },
    { parent: id, shapes: [1, 2, 3, 4].map((n) => ({ d: rect(-50 + ((n - 1) % 2) * 56, -4 + Math.floor((n - 1) / 2) * 60, 44, 44, 12), fill: 'white' as const, line: 4 })) },
    // the banner unfolds down from the top of the screen
    {
      parent: id,
      a: BANNER,
      p: BANNER,
      s: outAndBack<Vec>([100, 0], [100, 100], FIRST + i * GAP, 8, FOLD + (2 - i) * FOLD_GAP, 8),
      shapes: [
        { d: rect(-62, BANNER[1], 124, 80, 18), fill: 'white', depth: 0.5 },
        { d: rect(-50, BANNER[1] + 14, 34, 34, 9), fill: 'main', depth: 0.3 },
        { d: line([-6, BANNER[1] + 24], [44, BANNER[1] + 24]), line: 5, round: true },
        { d: line([-6, BANNER[1] + 42], [26, BANNER[1] + 42]), line: 4, round: true },
        { d: pill(-50, BANNER[1] + 58, 100, 10), fill: 'grey', line: 3 },
      ],
    },
  ]
}

const pushCampaign: Icon = {
  name: 'push-campaign',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 276], s: [92, 92], shapes: [] },
    // the send button, standing behind the row
    {
      parent: 'root',
      tilt: FACE,
      p: facePoint(...SEND),
      shapes: [{ d: rect(-80, -30, 160, 60, 30), fill: 'deep', depth: 0.6 }],
    },
    {
      parent: 'root',
      tilt: FACE,
      a: [0, 0],
      p: facePoint(...SEND),
      s: outAndBack<Vec>([100, 100], [86, 86], TAP, 5, TAP + 6, 5),
      shapes: [{ d: pill(-64, -20, 128, 40), fill: 'main', depth: 0.6 }, { d: line([-26, 0], [26, 0]), line: 6, round: true }],
    },
    ...PHONES.flatMap(phone),
    // a badge on the last phone as its banner lands
    { parent: 'phone2', a: [62, -140], p: [62, -140], s: popScale(LANDS(2), FOLD - 6), shapes: [{ d: ellipse(62, -140, 22), fill: 'hot', depth: 0.5 }, { d: line([62, -150], [62, -130]), line: 6 }] },
    glow('root', [200, -170], 22, popIn(LANDS(2) + 4, FOLD - 10)),
    glow('root', [-206, -110], 15, popIn(LANDS(2) + 10, FOLD - 6)),
  ],
}

export default pushCampaign
