// Meeting Alert
import { ellipse, line, pill, rect } from '../engine.ts'
import { EXT, FACE, LINE, buzz, facePoint, glow, numeral, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// An event card lies on the desk. A "5 min" chip pops onto its top corner and on that frame the card shakes, ripples
// leaving its edge; it shakes once more a beat later and settles. After a long hold the chip pops away.
const CARD = { x: -132, y: -120, w: 264, h: 240 }
const CHIP: Vec = [92, -136] // the chip's centre, over the card's top right corner
const CHIP_W = 124
const CHIP_H = 56
const ALERT = 18 // the chip lands, the card shakes
const AGAIN = 48 // the second shake
const GONE = 150

// one row of the card: a dot and a line
const detail = (y: number, w: number): ReadonlyArray<Shape> => [
  { d: ellipse(CARD.x + 62, y, 9), fill: 'grey' },
  { d: line([CARD.x + 84, y], [CARD.x + 84 + w, y]) },
]

// a tiny clock face for the chip
const clockMark = ([x, y]: Vec, r: number): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, r), fill: 'white', line: 4 },
  { d: line([x, y - r * 0.6], [x, y], [x + r * 0.45, y + r * 0.2]), line: 4, round: true },
]

const meetingAlert: Icon = {
  name: 'meeting-alert',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [246, 272], s: [108, 108], shapes: [] },
    wave('root', facePoint(0, -10), 196, ALERT - 6, -60, -20),
    wave('root', facePoint(0, -10), 196, AGAIN - 6, 120, 160),
    { id: 'card', parent: 'root', m: [buzz(ALERT, 4, 5), buzz(AGAIN, 3, 4)], shapes: [] },
    {
      id: 'face',
      parent: 'card',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 26), fill: 'white', depth: 1 },
        { d: rect(CARD.x, CARD.y, 26, CARD.h, 26), fill: 'deep', depth: 0.2 },
        { d: line([CARD.x + 52, CARD.y + 48], [CARD.x + 196, CARD.y + 48]), line: 9, round: true },
        { d: line([CARD.x + 52, CARD.y + 80], [CARD.x + 150, CARD.y + 80]) },
        ...detail(CARD.y + 128, 120),
        // attendees along the bottom
        ...[0, 1, 2].map((i): Shape => ({ d: ellipse(CARD.x + 70 + i * 30, CARD.y + 186, 16), fill: i === 1 ? 'main' : 'tint', depth: 0.3 })),
      ],
    },
    // the chip: pops onto the corner on the alert and trails the shake
    {
      parent: 'face',
      a: CHIP,
      p: CHIP,
      s: popScale(ALERT - 6, GONE),
      m: [buzz(ALERT + 4, 5, 5), buzz(AGAIN + 4, 4, 4)],
      shapes: [
        { d: pill(CHIP[0] - CHIP_W / 2, CHIP[1] - CHIP_H / 2, CHIP_W, CHIP_H), fill: 'hot', depth: 0.7 },
        ...clockMark([CHIP[0] - 34, CHIP[1]], 15),
        { d: numeral(5, CHIP[0] - 10, CHIP[1] - 15, 17, 30), line: 6 },
        { d: line([CHIP[0] + 18, CHIP[1] + 15], [CHIP[0] + 18, CHIP[1] + 2], [CHIP[0] + 28, CHIP[1] + 2], [CHIP[0] + 28, CHIP[1] + 15]), line: 5 },
        { d: line([CHIP[0] + 28, CHIP[1] + 2], [CHIP[0] + 38, CHIP[1] + 2], [CHIP[0] + 38, CHIP[1] + 15]), line: 5 },
      ],
    },
    glow('root', [-168, -150], 22, popIn(ALERT + 8, GONE - 20)),
    glow('root', [176, 110], 15, popIn(ALERT + 14, GONE - 14)),
  ],
}

export default meetingAlert
