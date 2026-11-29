// Auto Backup
import { line, rect } from '../engine.ts'
import { IN, POP, SOFT } from '../motions.ts'
import { CLOUD, EXT, FACE, LINE, checkBadge, glow, hit, popIn, popScale, sheet, toggle } from '../parts.ts'
import type { Icon, Layer, Vec } from '../engine.ts'

// A backup settings card waits under a cloud. Its switch flips on, and one after another three files lift off the card and
// float up into the cloud, which takes each one; when the last is in, a check lands on the cloud. After a hold the check goes
// and the switch flips off.
const CARD = { x: -150, y: 4, w: 300, h: 156 }
const CLOUD_AT: Vec = [20, -150]
const ON = 10 // the switch starts on
const FLIP_LEN = 16
const SEND = ON + FLIP_LEN + 4 // the first file lifts off
const STEP = 16
const RISE = 32
const DONE = SEND + STEP * 2 + RISE + 4 // the check lands
const CLEAR = 130 // the check goes
const OFF = CLEAR + 8 // the switch flips off
const FILES: ReadonlyArray<{ from: Vec; tag: 'main' | 'ok' | 'hot'; kind: 'doc' | 'img' | 'pdf' }> = [
  { from: [-96, 54], tag: 'main', kind: 'doc' },
  { from: [-30, 50], tag: 'ok', kind: 'img' },
  { from: [36, 54], tag: 'hot', kind: 'pdf' },
]
const send = (i: number) => SEND + i * STEP
const landed = (i: number) => send(i) + RISE

const file = ({ from, tag, kind }: (typeof FILES)[number], i: number): Layer => {
  const to: Vec = [CLOUD_AT[0] + (i - 1) * 30, CLOUD_AT[1] + 10]
  const t = send(i)
  return {
    parent: 'face',
    p: [[t, from, SOFT, [[0, -40], [0, 30]]], [landed(i), to]],
    r: [[t, 0, SOFT], [landed(i), (i - 1) * 12]],
    s: [[t - 8, [0, 0], POP], [t, [100, 100], 0], [landed(i) - 8, [100, 100], IN], [landed(i), [0, 0]]],
    shapes: sheet(56, 70, tag, kind),
  }
}

const autoBackup: Icon = {
  name: 'auto-backup',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 270], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: line([CARD.x + 26, CARD.y + 118], [CARD.x + 130, CARD.y + 118]), line: 7, round: true },
      ],
    },
    ...toggle('face', CARD.x + CARD.w - 108, CARD.y + 118, ON, FLIP_LEN, OFF),
    ...FILES.map(file),
    // the cloud: takes each file as it arrives
    {
      id: 'cloud',
      parent: 'face',
      p: CLOUD_AT,
      m: FILES.map((_, i) => hit(landed(i), [0, 6], 0.7)),
      shapes: [{ d: CLOUD, fill: 'white', depth: 1 }],
    },
    { parent: 'cloud', a: [70, 34], p: [70, 34], s: popScale(DONE, CLEAR), shapes: checkBadge([70, 34], 30, 0.5) },
    glow('root', [-190, -150], 20, popIn(DONE + 6, CLEAR - 16)),
    glow('root', [180, -40], 14, popIn(DONE + 12, CLEAR - 10)),
  ],
}

export default autoBackup
