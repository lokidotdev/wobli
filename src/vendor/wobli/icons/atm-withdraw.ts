// ATM Withdraw
import { ellipse, line, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A cash machine with its screen, card slot, keypad and cash slot. A bank card pops up over the card slot and slides down
// into it; then three notes slide out of the cash slot one after another, with a sparkle. After the hold the notes slide back
// in, the card comes back up out of its slot and pops away.
const BODY = { x: -140, y: -200, w: 280, h: 420 }
const CARD_SLOT = -40 // the card slot's line: the plate below it hides the card
const CASH_SLOT = 108 // the cash slot's line: the notes come out below it
const CARD = { x: -60, y: -130, w: 120, h: 76 }
const IN_BY: Vec = [0, 82] // how far the card slides into its slot
const NOTE = { w: 150, h: 68 }
const NOTE_TOP = CASH_SLOT - NOTE.h - 6 // a note's top while it waits hidden behind the plate
const OUT_BY: Vec = [0, 100] // how far a note slides out
const SHOW = 6 // the card pops up
const INSERT = SHOW + 10 // and slides in
const INSERT_LEN = 18
const CASH = INSERT + INSERT_LEN + 8 // the first note starts out
const CASH_GAP = 6
const CASH_LEN = 18
const DONE = CASH + CASH_GAP * 2 + CASH_LEN
const TAKE_BACK = 114 // the notes slide back in, last first
const RETURN = 126 // the card comes back up
const GONE = RETURN + INSERT_LEN + 4

const note = (i: number): Layer => {
  const dx = (i - 1) * 10
  return {
    parent: 'atm',
    p: outAndBack<Vec>([dx, -i * 4], [dx, OUT_BY[1] - i * 4 + i * 10], CASH + i * CASH_GAP, CASH_LEN, TAKE_BACK + (2 - i) * 4, 14),
    shapes: [
      { d: rect(-NOTE.w / 2, NOTE_TOP, NOTE.w, NOTE.h, 10), fill: 'ok', depth: 0.25 },
      { d: rect(-NOTE.w / 2 + 12, NOTE_TOP + 10, NOTE.w - 24, NOTE.h - 20, 6) },
      { d: ellipse(0, NOTE_TOP + NOTE.h / 2, 14), fill: 'white' },
    ],
  }
}

const keys = (): ReadonlyArray<Shape> =>
  [0, 1, 2].flatMap((c) => [0, 1].map((r): Shape => ({ d: rect(-84 + c * 46, 6 + r * 38, 38, 28, 8), fill: c === 2 && r === 1 ? 'ok' : 'grey', depth: 0.3 })))

const atmWithdraw: Icon = {
  name: 'atm-withdraw',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 242], s: [86, 86], shapes: [] },
    {
      id: 'atm',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(BODY.x, BODY.y, BODY.w, BODY.h, 30), fill: 'deep', depth: 1 },
        { d: rect(-110, -178, 220, 112, 16), fill: 'tint', depth: 0.3 },
        { d: line([-80, -140], [40, -140]), line: 6, round: true },
        { d: line([-80, -110], [0, -110]), line: 4, round: true },
      ],
    },
    ...[0, 1, 2].map(note),
    // the card: pops up over its slot, slides down into it, and later comes back up and goes
    {
      parent: 'atm',
      a: [0, CARD.y + CARD.h],
      p: outAndBack<Vec>([0, CARD.y + CARD.h], [0, CARD.y + CARD.h + IN_BY[1]], INSERT, INSERT_LEN, RETURN, INSERT_LEN),
      s: popScale(SHOW, GONE),
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 10), fill: 'main', depth: 0.25 },
        { d: rect(CARD.x + 14, CARD.y + 14, 24, 18, 5), fill: 'gold' },
        { d: line([CARD.x + 14, CARD.y + 48], [CARD.x + 70, CARD.y + 48]), line: 4, round: true },
      ],
    },
    // the front plate between the slots: the card and the waiting notes are behind it
    {
      parent: 'atm',
      shapes: [
        { d: rect(BODY.x + 10, CARD_SLOT, BODY.w - 20, CASH_SLOT - CARD_SLOT, 14), fill: 'deep', depth: 0.15 },
        { d: rect(-62, CARD_SLOT - 5, 124, 10, 5), fill: 'ink', line: false },
        ...keys(),
        { d: rect(-90, CASH_SLOT - 7, 180, 14, 7), fill: 'ink', line: false },
      ],
    },
    glow('root', [180, -180], 22, popIn(DONE, TAKE_BACK - 8)),
    glow('root', [-200, -60], 15, popIn(DONE + 6, TAKE_BACK - 2)),
  ],
}

export default atmWithdraw
