// Attachment Send
import { line, pill, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, bubble, glow, outAndBack, popIn, popScale, sheet } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// A chat card with a composer along its bottom. The paperclip button sinks under the tap and a file grows out of it, rises
// up the thread and lands in the empty slot, where a sent bubble grows around it from its tail. After a hold the bubble and
// its file shrink back into the thread and the slot is empty again.
const CARD = { x: -146, y: -186, w: 292, h: 372 }
const CLIP: Vec = [CARD.x + 50, CARD.y + CARD.h - 50] // the paperclip button's centre
const SLOT: Vec = [72, -36] // where the file lands, inside the sent bubble
const BUBBLE = { x: 10, y: -96, w: 124, h: 120 }
const TAP = 10 // the button sinks
const RISE = TAP + 10 // the file grows out of the button
const LAND = RISE + 34 // it lands; the bubble grows around it
const CLEAR = 146 // the bubble and file shrink away

// a paperclip as one ink stroke, centred on x y
const paperclip = ([x, y]: Vec) =>
  `M${x - 6} ${y + 14}L${x - 6} ${y - 12}A9 9 0 0 1 ${x + 12} ${y - 12}L${x + 12} ${y + 18}A14 14 0 0 1 ${x - 16} ${y + 18}L${x - 16} ${y - 4}`

const attachmentSend: Icon = {
  name: 'attachment-send',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [94, 94], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'paper', depth: 1 },
        { d: rect(CARD.x + 14, CARD.y + 14, CARD.w - 28, 40, 14), fill: 'deep', depth: 0.4 },
        { d: line([CARD.x + 34, CARD.y + 34], [CARD.x + 110, CARD.y + 34]), line: 7 },
        // an earlier message
        { d: bubble(CARD.x + 20, CARD.y + 76, 130, 56, 'left', 22), fill: 'white', depth: 0.6 },
        { d: line([CARD.x + 42, CARD.y + 104], [CARD.x + 120, CARD.y + 104]), line: 4 },
        // the composer: a text field and the send arrow
        { d: pill(CARD.x + 84, CARD.y + CARD.h - 74, 190, 48), fill: 'white', depth: 0.4 },
        { d: line([CARD.x + 240, CARD.y + CARD.h - 50], [CARD.x + 258, CARD.y + CARD.h - 50]), line: 6, round: true },
      ],
    },
    // the paperclip button: sinks under the tap and comes back up
    {
      parent: 'face',
      m: { p: outAndBack<Vec>([0, 0], [0, 6], TAP, 6, TAP + 8, 10) },
      shapes: [{ d: rect(CLIP[0] - 30, CLIP[1] - 30, 60, 60, 18), fill: 'main', depth: 0.6 }, { d: paperclip(CLIP), line: 6, round: true }],
    },
    // the sent bubble: grows around the file from its tail corner
    {
      parent: 'face',
      a: [BUBBLE.x + BUBBLE.w, BUBBLE.y + BUBBLE.h + 20],
      p: [BUBBLE.x + BUBBLE.w, BUBBLE.y + BUBBLE.h + 20],
      s: popScale(LAND - 6, CLEAR + 4),
      shapes: [{ d: bubble(BUBBLE.x, BUBBLE.y, BUBBLE.w, BUBBLE.h, 'right', 26), fill: 'main', depth: 0.6 }],
    },
    // the file: grows out of the button, rises along the thread into the bubble
    {
      parent: 'face',
      a: SLOT,
      p: [[RISE, CLIP, SNAP, [[0, -60], [-40, 60]]], [LAND, SLOT]],
      s: [[RISE, [0, 0], SNAP], [RISE + 14, [100, 100], 0], [CLEAR, [100, 100], SNAP], [CLEAR + 18, [0, 0]]],
      shapes: sheet(70, 90, 'gold', 'doc', SLOT[0], SLOT[1]),
    },
    glow('root', [178, -170], 22, popIn(LAND + 4, CLEAR - 10)),
    glow('root', [-186, 0], 15, popIn(LAND + 10, CLEAR - 4)),
  ],
}

export default attachmentSend
