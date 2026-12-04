// Document Scan
import { line, pill, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, buzz, glow, outAndBack, phoneBody, popIn, popScale, sheet } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A phone frames a paper page in its viewfinder. It leans in as it locks on, a scan line grows out of its middle, sweeps down
// the page and shrinks back into itself. On the frame the scan lands the phone buzzes and a PDF rises out of the screen and
// sits beside it. After a hold the PDF sinks back into the screen and the phone settles on the path it leaned in on.
const PAGE = { x: -48, y: -78, w: 96, h: 124 }
const SCAN_TOP: Vec = [0, PAGE.y + 4]
const SCAN_RUN = PAGE.h - 8
const SCANNED = 58 // the sweep lands
const RETURN = 140 // the PDF goes back
const PDF_OUT: Vec = [112, -92]

// the paper in the viewfinder: a sheet with a few ink lines
const PAPER: ReadonlyArray<Shape> = [
  { d: rect(PAGE.x, PAGE.y, PAGE.w, PAGE.h, 6), fill: 'white', depth: 0.3 },
  ...[0, 1, 2, 3, 4].map((i): Shape => ({ d: line([PAGE.x + 16, PAGE.y + 24 + i * 20], [PAGE.x + PAGE.w - (i % 2 ? 34 : 16), PAGE.y + 24 + i * 20]), line: 4 })),
]

// four corner brackets around the page, the camera locking on
const BRACKETS: ReadonlyArray<Shape> = [-1, 1].flatMap((sx) =>
  [-1, 1].map((sy): Shape => {
    const [cx, cy] = [sx * 60, PAGE.y + PAGE.h / 2 + sy * 74]
    return { d: line([cx, cy - sy * 20], [cx, cy], [cx - sx * 20, cy]), line: 7 }
  }),
)

const documentScan: Icon = {
  name: 'document-scan',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [236, 262], s: [108, 108], shapes: [] },
    { id: 'phone', parent: 'root', m: [{ p: outAndBack<Vec>([0, 0], [-6, -10], 0, 26, RETURN + 6, 26) }, buzz(SCANNED, 2.5)], shapes: [] },
    { parent: 'phone', tilt: FACE, shapes: phoneBody(32, 'deep') },
    { id: 'screen', parent: 'phone', tilt: FACE, shapes: [{ d: PHONE_SCREEN(22), fill: 'tint' }] },
    { parent: 'phone', tilt: FACE, shapes: [...PAPER, ...BRACKETS, { d: pill(-36, 116, 72, 8), fill: 'ink', line: false }] },
    // the scan line: grows out of its middle, sweeps down the page, shrinks back into itself
    {
      parent: 'phone',
      tilt: FACE,
      clip: 'screen',
      a: SCAN_TOP,
      p: SCAN_TOP,
      ip: 8,
      op: SCANNED + 4,
      s: outAndBack<Vec>([0, 100], [100, 100], 8, 12, SCANNED - 12, 12),
      m: { p: [[14, [0, 0], SNAP], [SCANNED - 6, [0, SCAN_RUN]]] },
      shapes: [{ d: pill(-64, SCAN_TOP[1] - 5, 128, 10), fill: 'main', line: 4 }],
    },
    // the PDF rises out of the screen on the frame the scan lands and sinks back into it
    {
      parent: 'phone',
      tilt: FACE,
      m: { p: outAndBack<Vec>([0, 0], PDF_OUT, SCANNED, 28, RETURN, 24), r: outAndBack(0, 8, SCANNED + 4, 28, RETURN, 24), s: popScale(SCANNED - 2, RETURN + 6) },
      shapes: sheet(104, 132, 'hot', 'pdf'),
    },
    glow('root', [178, -176], 22, popIn(SCANNED + 22, RETURN - 12)),
    glow('root', [-140, -60], 15, popIn(SCANNED + 28, RETURN - 6)),
  ],
}

export default documentScan
