// Chat with Doc
import { line, pill, poly, rect, star } from '../engine.ts'
import { EXT, FACE, LINE, bubble, glow, outAndBack, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A document sits beside a chat. A question bubble pops up; the passage that answers it lights up in the document, a
// highlight sweeping across two of its lines; then the answer bubble pops in below the question with a spark, its lines
// writing out. After a hold the answer, the highlight and the question go, in that order.
const DOC = { x: -186, y: -160, w: 168, h: 300 }
const DOC_LINES = [-104, -76, -48, -20, 8, 36, 64, 92]
const PASSAGE = [3, 4] // the lines that light up
const Q = { x: 6, y: -134, w: 176, h: 70 }
const A = { x: -2, y: -16, w: 190, h: 112 }
const ASK = 8 // the question pops
const LIGHT = ASK + 20 // the highlight sweeps
const SWEEP = 12
const ANSWER = LIGHT + SWEEP * PASSAGE.length + 6 // the answer pops
const WRITE = ANSWER + 10
const CLEAR = 124

const docLine = (y: number, i: number): Shape => ({ d: line([DOC.x + 22, y], [DOC.x + DOC.w - (i % 3 === 2 ? 60 : 24), y]), line: 5, round: true })

const highlight = (k: number): Layer => {
  const y = DOC_LINES[PASSAGE[k]]
  const t = LIGHT + k * SWEEP
  return {
    parent: 'face',
    a: [DOC.x + 14, y],
    p: [DOC.x + 14, y],
    s: outAndBack<Vec>([0, 100], [100, 100], t, SWEEP, CLEAR + 8 - k * 4, 10),
    shapes: [{ d: pill(DOC.x + 14, y - 12, DOC.w - 28, 24), fill: 'gold', depth: 0.15 }],
  }
}

const chatWithDoc: Icon = {
  name: 'chat-with-doc',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 262], s: [96, 96], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: poly([[DOC.x, DOC.y], [DOC.x + DOC.w - 40, DOC.y], [DOC.x + DOC.w, DOC.y + 40], [DOC.x + DOC.w, DOC.y + DOC.h], [DOC.x, DOC.y + DOC.h]], [18, 3, 3, 18, 18]), fill: 'white', depth: 1 },
        { d: poly([[DOC.x + DOC.w - 40, DOC.y], [DOC.x + DOC.w - 40, DOC.y + 40], [DOC.x + DOC.w, DOC.y + 40]], 3), fill: 'grey' },
        { d: line([DOC.x + 22, DOC.y + 28], [DOC.x + 90, DOC.y + 28]), line: 8, round: true },
      ],
    },
    ...PASSAGE.map((_, k) => highlight(k)),
    { parent: 'face', shapes: DOC_LINES.map(docLine) },
    // the question: pops up with its tail to the right
    {
      parent: 'face',
      a: [Q.x + Q.w - 10, Q.y + Q.h + 20],
      p: [Q.x + Q.w - 10, Q.y + Q.h + 20],
      s: popScale(ASK, CLEAR + 12),
      shapes: [
        { d: bubble(Q.x, Q.y, Q.w, Q.h, 'right', 22), fill: 'main', depth: 0.6 },
        { d: line([Q.x + 22, Q.y + 26], [Q.x + Q.w - 26, Q.y + 26]), line: 5, round: true },
        { d: line([Q.x + 22, Q.y + 46], [Q.x + Q.w - 70, Q.y + 46]), line: 5, round: true },
      ],
    },
    // the answer: pops in under the question with a spark, its lines writing out
    {
      id: 'answer',
      parent: 'face',
      a: [A.x + 10, A.y + A.h + 20],
      p: [A.x + 10, A.y + A.h + 20],
      s: popScale(ANSWER, CLEAR),
      shapes: [{ d: bubble(A.x, A.y, A.w, A.h, 'left', 24), fill: 'tint', depth: 0.6 }, { d: star(A.x + 30, A.y + 30, 16, 0.36, 4, 2), fill: 'gold', depth: 0.3 }],
    },
    ...[0, 1, 2].map((i): Layer => ({
      parent: 'answer',
      shapes: [{ d: line([A.x + (i ? 24 : 56), A.y + 30 + i * 28], [A.x + A.w - (i === 2 ? 70 : 24), A.y + 30 + i * 28]), line: 5, round: true, trim: outAndBack(0, 1, WRITE + i * 6, 10, CLEAR - 8, 8) }],
    })),
    glow('root', [196, -190], 20, popIn(WRITE + 8, CLEAR - 16)),
    glow('root', [200, 120], 14, popIn(WRITE + 14, CLEAR - 10)),
  ],
}

export default chatWithDoc
