// Health Potion
import { ellipse, line, pill, rect } from '../engine.ts'
import { EASY, IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A potion flask stands under a health bar that has run low. The flask tips back as it is drunk and its liquid drains; as it
// drains the health bar refills to full and the heart beside it swells, with a sparkle. The flask rights itself. After the hold
// the bar runs back down and the flask fills again, ready for the next sip.
const TIP = 12 // the flask tips back
const TIP_LEN = 16
const DRINK = TIP + TIP_LEN // the liquid starts to drain and the bar to fill
const DRINK_LEN = 30
const FULL = DRINK + DRINK_LEN // full health: the heart swells
const UPRIGHT = FULL + 4 // the flask rights itself
const RESET = 136 // the bar runs down and the flask fills again
const RESET_LEN = 26

const FLASK_MID: Vec = [-24, 56] // the flask body's centre on the face
const R = 62
const LEVEL_FULL = FLASK_MID[1] - 18 // the liquid's top line, full
const LEVEL_LOW = FLASK_MID[1] + 30 // and drunk, a last sip left
const liquid = (y: number) => rect(FLASK_MID[0] - R - 10, y, R * 2 + 20, FLASK_MID[1] + R + 10 - y, 0)
const LIQUID: Track<string> = [[DRINK, liquid(LEVEL_FULL), EASY], [FULL, liquid(LEVEL_LOW), 0], [RESET, liquid(LEVEL_LOW), EASY], [RESET + RESET_LEN, liquid(LEVEL_FULL)]]

const BAR = { x: -70, y: -150, w: 220, h: 32 }
const LOW = 0.25
const bar = (k: number) => pill(BAR.x, BAR.y, Math.max(BAR.h, BAR.w * k), BAR.h)
const HEALTH: Track<string> = [[DRINK, bar(LOW), EASY], [FULL, bar(1), 0], [RESET, bar(1), EASY], [RESET + RESET_LEN, bar(LOW)]]
const HEART: Vec = [-110, BAR.y + BAR.h / 2]
const HEART_D = `M${HEART[0]} ${HEART[1] + 26}C${HEART[0] - 40} ${HEART[1]} ${HEART[0] - 34} ${HEART[1] - 30} ${HEART[0]} ${HEART[1] - 14}C${HEART[0] + 34} ${HEART[1] - 30} ${HEART[0] + 40} ${HEART[1]} ${HEART[0]} ${HEART[1] + 26}Z`

const BASE: Vec = [FLASK_MID[0], FLASK_MID[1] + R] // the flask tips about the bottom of its body

// the glass: a neck and a round body; the flask layer draws it and masks the liquid with it
const glass = (): ReadonlyArray<Shape> => [
  { d: rect(FLASK_MID[0] - 22, FLASK_MID[1] - R - 52, 44, 64, 8), fill: 'white', depth: 0.6 },
  { d: ellipse(FLASK_MID[0], FLASK_MID[1], R), fill: 'white', depth: 1 },
]

const healthPotion: Icon = {
  name: 'health-potion',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [118, 118], shapes: [] },
    {
      id: 'hud',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: pill(BAR.x, BAR.y, BAR.w, BAR.h), fill: 'paper', depth: 0.5 },
        { d: HEALTH, fill: 'ok', depth: 0.5 },
      ],
    },
    { parent: 'hud', a: HEART, p: HEART, s: outAndBack<Vec>([100, 100], [124, 124], FULL, 6, FULL + 6, 16), shapes: [{ d: HEART_D, fill: 'hot', depth: 0.7 }] },
    {
      id: 'flask',
      parent: 'root',
      tilt: FACE,
      a: BASE,
      p: BASE,
      r: [[TIP, 0, SOFT], [TIP + TIP_LEN, -28, 0], [UPRIGHT, -28, IN], [UPRIGHT + TIP_LEN, 0]],
      shapes: glass(),
    },
    { parent: 'flask', clip: 'flask', shapes: [{ d: LIQUID, fill: 'main', line: false }] },
    {
      parent: 'flask',
      shapes: [
        { d: ellipse(FLASK_MID[0], FLASK_MID[1], R) }, // the body's outline again, over the liquid
        { d: line([FLASK_MID[0] - 34, FLASK_MID[1] - 28], [FLASK_MID[0] - 24, FLASK_MID[1] - 40]), line: 6, round: true },
        { d: rect(FLASK_MID[0] - 28, FLASK_MID[1] - R - 74, 56, 28, 8), fill: 'gold', depth: 0.6 },
      ],
    },
    glow('root', [160, -120], 22, popIn(FULL + 2, RESET - 8)),
    glow('root', [-170, -10], 15, popIn(FULL + 8, RESET - 2)),
  ],
}

export default healthPotion
