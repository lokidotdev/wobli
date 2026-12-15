// Level Up
import { line, pill, poly, rect } from '../engine.ts'
import { EASY, IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, SHIELD, SHIELD_IN, glow, numeral, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Track, Vec } from '../engine.ts'

// A player card with a level shield and an XP bar part full. The bar fills to the end; on the frame it tops out the shield
// swells, its number rolls from 4 to 5 and an up arrow rises out of it with a sparkle. After the hold the arrow sinks back in,
// the number rolls down and the bar drains to where it started.
const FILL = 10 // the bar starts filling
const FILL_LEN = 34
const FULL = FILL + FILL_LEN // the bar tops out: the level goes up
const ROLL = 10 // frames the number takes to roll
const DRAIN = 140 // the bar drains, the number rolls back
const DRAIN_LEN = 24

const BADGE: Vec = [-80, -64] // the shield's middle on the card
const BADGE_K = 0.62
const BAR = { x: -120, y: 70, w: 240, h: 32 }
const BAR_START = 0.35 // how full the bar is at rest

// the level, one ink stroke centred on the shield; the shared numeral rolls between digits
const num = (n: number) => numeral(n, BADGE[0] - 17, BADGE[1] - 32, 34, 52)
const NUMBER: Track<string> = [[FULL, num(4), SOFT], [FULL + ROLL, num(5), 0], [DRAIN, num(5), IN], [DRAIN + ROLL, num(4)]]

const filled = (k: number) => pill(BAR.x, BAR.y, Math.max(BAR.h, BAR.w * k), BAR.h)
const BAR_D: Track<string> = [[FILL, filled(BAR_START), EASY], [FULL, filled(1), 0], [DRAIN, filled(1), EASY], [DRAIN + DRAIN_LEN, filled(BAR_START)]]

const ARROW = poly([[0, -40], [34, -4], [14, -4], [14, 36], [-14, 36], [-14, -4], [-34, -4]], 4)
const ARROW_AT: Vec = [BADGE[0] + 74, BADGE[1] - 64] // rises off the shield's shoulder

const levelUp: Icon = {
  name: 'level-up',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [100, 100], shapes: [] },
    {
      id: 'card',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-150, -150, 300, 290, 28), fill: 'white', depth: 1 },
        { d: line([28, -54], [116, -54]), line: 7, round: true },
        { d: line([28, -28], [84, -28]) },
        { d: line([-120, 40], [-40, 40]), line: 4 },
        { d: pill(BAR.x, BAR.y, BAR.w, BAR.h), fill: 'paper', depth: 0.3 },
        { d: BAR_D, fill: 'ok', depth: 0.3 },
      ],
    },
    {
      id: 'badge',
      parent: 'card',
      a: [0, 0],
      p: BADGE,
      s: outAndBack<Vec>([BADGE_K * 100, BADGE_K * 100], [BADGE_K * 118, BADGE_K * 118], FULL, 6, FULL + 6, 16),
      shapes: [
        { d: SHIELD, fill: 'deep', depth: 1 },
        { d: SHIELD_IN, fill: 'main', depth: 0.3 },
      ],
    },
    { parent: 'card', shapes: [{ d: NUMBER, line: 9 }] },
    {
      parent: 'card',
      a: [0, 36],
      p: ARROW_AT,
      m: { p: outAndBack<Vec>([0, 30], [0, 0], FULL, 16, DRAIN - 12, 12) },
      s: popScale(FULL, DRAIN - 8),
      shapes: [{ d: ARROW, fill: 'ok', depth: 0.6 }],
    },
    glow('root', [150, -170], 22, popIn(FULL + 4, DRAIN - 10)),
    glow('root', [-190, -60], 15, popIn(FULL + 10, DRAIN - 4)),
  ],
}

export default levelUp
