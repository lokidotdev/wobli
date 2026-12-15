// Calendar Invite
import { line, pill, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Track, Vec } from '../engine.ts'

// A month calendar lies on the table. An invite envelope drops in onto one of its days and the calendar takes the landing;
// the flap swings open and the envelope folds away into the day, leaving an event chip in its place. After the hold the
// chip goes and the day is free again.
const CAL = { x: -170, y: -160, w: 340, h: 320 }
const COLS = 5
const ROWS = 4
const CELL = { w: 56, h: 48, gap: 8 }
const GRID = { x: CAL.x + 20, y: CAL.y + 84 }
const cell = (c: number, r: number): Vec => [GRID.x + c * (CELL.w + CELL.gap) + CELL.w / 2, GRID.y + r * (CELL.h + CELL.gap) + CELL.h / 2]
const DAY = cell(3, 1) // the day the invite lands on
const ENV = { w: 96, h: 64 }

const DROP = 8 // the envelope pops in above
const FALL = DROP + 8
const LAND = FALL + 16 // it lands on the day
const OPEN = LAND + 6 // the flap swings open
const FOLD = OPEN + 12 // the envelope folds away, the chip pops in
const CLEAR = 136

const FALL_FROM: Vec = [110, -170]
const ENVELOPE: Track<Vec> = [[FALL, FALL_FROM, IN], [LAND, [0, 0]]]

const calendarInvite: Icon = {
  name: 'calendar-invite',
  frames: 180,
  still: FOLD + 40,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [244, 266], s: [96, 96], shapes: [] },
    {
      id: 'cal',
      parent: 'root',
      tilt: FACE,
      m: hit(LAND, [0, 6], 0.5),
      shapes: [
        { d: rect(CAL.x, CAL.y, CAL.w, CAL.h, 26), fill: 'white', depth: 1 },
        { d: rect(CAL.x, CAL.y, CAL.w, 64, 26), fill: 'main', line: false },
        { d: line([CAL.x, CAL.y + 64], [CAL.x + CAL.w, CAL.y + 64]) },
        ...[-90, 90].map((x) => ({ d: rect(x - 9, CAL.y - 18, 18, 36, 6), fill: 'deep' as const, depth: 0.6 })),
        ...Array.from({ length: COLS * ROWS }, (_, i) => {
          const [x, y] = cell(i % COLS, Math.floor(i / COLS))
          return { d: rect(x - CELL.w / 2, y - CELL.h / 2, CELL.w, CELL.h, 8), fill: 'tint' as const, line: 3 }
        }),
      ],
    },
    // the event chip left in the day
    {
      parent: 'cal',
      a: DAY,
      p: DAY,
      s: popScale(FOLD, CLEAR),
      shapes: [{ d: rect(DAY[0] - CELL.w / 2, DAY[1] - CELL.h / 2, CELL.w, CELL.h, 8), fill: 'gold', depth: 0.4 }, { d: pill(DAY[0] - 18, DAY[1] - 4, 36, 8), fill: 'white', line: 3 }],
    },
    // the envelope: drops in, its flap swings open, it folds away into the day
    {
      id: 'env',
      parent: 'cal',
      a: DAY,
      p: DAY,
      m: { p: ENVELOPE },
      s: [[DROP - 8, [0, 0], SOFT], [DROP, [100, 100], 0], [FOLD - 4, [100, 100], IN], [FOLD + 6, [0, 0]]],
      ip: DROP - 8,
      op: FOLD + 7,
      shapes: [
        { d: rect(DAY[0] - ENV.w / 2, DAY[1] - ENV.h / 2, ENV.w, ENV.h, 8), fill: 'white', depth: 0.5 },
        { d: line([DAY[0] - ENV.w / 2, DAY[1] + ENV.h / 2], [DAY[0], DAY[1] + 4], [DAY[0] + ENV.w / 2, DAY[1] + ENV.h / 2]), line: 4 },
      ],
    },
    {
      parent: 'env',
      a: [DAY[0], DAY[1] - ENV.h / 2],
      p: [DAY[0], DAY[1] - ENV.h / 2],
      s: [[OPEN, [100, 100], SOFT], [OPEN + 8, [100, -100]]],
      shapes: [{ d: poly([[DAY[0] - ENV.w / 2, DAY[1] - ENV.h / 2], [DAY[0] + ENV.w / 2, DAY[1] - ENV.h / 2], [DAY[0], DAY[1] + 6]], [6, 6, 4]), fill: 'main', depth: 0.3 }],
    },
    glow('root', [180, -180], 22, popIn(FOLD + 4, CLEAR - 10)),
    glow('root', [-210, 60], 15, popIn(FOLD + 10, CLEAR - 6)),
  ],
}

export default calendarInvite
