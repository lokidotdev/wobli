// File Preview
import { ellipse, line, poly, rect } from '../engine.ts'
import { CURSOR, EXT, FACE, LINE, glow, outAndBack, popIn, popScale, sheet } from '../parts.ts'
import type { Icon, Vec } from '../engine.ts'

// The pointer glides onto a document and the document lifts the moment it arrives. A preview card rises out from behind
// the page's top edge, showing the picture inside. After a hold the pointer slips away, the card sinks back behind the page
// on the mirror of the way it rose, and the page settles.
const ARRIVE = 18 // the pointer lands, the page lifts
const PEEK = 28 // the preview starts to rise
const HIDE = 112 // the preview sinks back
const LEAVE = 130 // the pointer leaves
const CARD = { x: -66, y: -52, w: 132, h: 112 }
const PEEK_TO: Vec = [8, -136]

const filePreview: Icon = {
  name: 'file-preview',
  frames: 180,
  still: 84,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [240, 306], s: [122, 122], m: { p: outAndBack<Vec>([0, 0], [0, -10], ARRIVE - 2, 24, LEAVE - 4, 24) }, shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the preview: drawn before the page, so it hides behind it at rest and rises out from its top edge
    {
      parent: 'face',
      m: { p: outAndBack<Vec>([0, 0], PEEK_TO, PEEK, 30, HIDE, 26), r: outAndBack(0, -4, PEEK + 4, 30, HIDE, 26) },
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 16), fill: 'white', depth: 0.6 },
        { d: rect(CARD.x + 12, CARD.y + 12, CARD.w - 24, CARD.h - 44, 8), fill: 'tint' },
        { d: poly([[CARD.x + 12, CARD.y + 66], [CARD.x + 46, CARD.y + 30], [CARD.x + 70, CARD.y + 52], [CARD.x + 88, CARD.y + 40], [CARD.x + CARD.w - 12, CARD.y + 66]], 3), fill: 'main' },
        { d: ellipse(CARD.x + CARD.w - 34, CARD.y + 30, 9), fill: 'gold' },
        { d: line([CARD.x + 16, CARD.y + CARD.h - 16], [CARD.x + 76, CARD.y + CARD.h - 16]) },
      ],
    },
    { parent: 'face', shapes: sheet(152, 196, 'main', 'doc') },
    {
      parent: 'root',
      m: { p: outAndBack<Vec>([112, 48], [34, 16], 0, ARRIVE + 4, LEAVE, 22), s: popScale(0, 150) },
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [-130, -168], 18, popIn(PEEK + 24, HIDE - 6)),
    glow('root', [112, -196], 14, popIn(PEEK + 30, HIDE - 2)),
  ],
}

export default filePreview
