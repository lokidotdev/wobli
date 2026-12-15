// Screen Reader
import { line, pill, poly, rect } from '../engine.ts'
import { EASY, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, glow, outAndBack, popIn, soundWave } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A page of text with a speaker beside it. The reader works down the page: a gold highlight sweeps along each line in turn,
// and as it reads the speaker pulses and sends sound waves out, two beats a line. When the highlight leaves the last line a
// sparkle lands, and the page holds quiet until the reader starts again from the top.
const PAGE = { x: -206, y: -150, w: 236, h: 290 }
const LINES = [-74, -16, 42, 100] // each line's centre y
const LINE_W = [184, 160, 190, 110]
const LINE_X = PAGE.x + 26
const SPEAKER: Vec = [116, -10]

const FIRST = 12
const READ = 24 // frames to read a line
const NEXT = 26
const readAt = (i: number) => FIRST + i * NEXT
const DONE = readAt(LINES.length - 1) + READ

// the highlight grows along the line as it reads, then slides off its far end
const HL_H = 34
const hl = (x: number, w: number, y: number) => pill(x, y - HL_H / 2, Math.max(w, HL_H), HL_H)
const highlight = (i: number): Layer => {
  const [x, w, y, t] = [LINE_X - 10, LINE_W[i] + 20, LINES[i], readAt(i)]
  const d: Track<string> = [[t, hl(x, 0, y), EASY], [t + READ, hl(x, w, y), 0], [t + READ + 2, hl(x, w, y), SOFT], [t + READ + 8, hl(x + w - HL_H, 0, y)]]
  return { parent: 'face', ip: t, op: t + READ + 9, shapes: [{ d, fill: 'gold', depth: 0.1 }] }
}

// two beats a line: each beat the speaker swells and its waves flash out, the outer one a moment after the inner
const BEATS = LINES.flatMap((_, i) => [readAt(i) + 2, readAt(i) + 12])
const SWELL: Track<Vec> = BEATS.flatMap((t) => outAndBack<Vec>([100, 100], [110, 110], t, 3, t + 3, 5)) as Array<Key<Vec>>
const WAVES: Vec = [SPEAKER[0] + 20, SPEAKER[1]]

const screenReader: Icon = {
  name: 'screen-reader',
  frames: 180,
  still: readAt(2) + 12,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [262, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [{ d: rect(PAGE.x, PAGE.y, PAGE.w, PAGE.h, 24), fill: 'white', depth: 1 }] },
    ...LINES.map((_, i) => highlight(i)),
    { parent: 'face', shapes: LINES.map((y, i): Shape => ({ d: line([LINE_X, y], [LINE_X + LINE_W[i], y]), line: 9, round: true })) },
    {
      parent: 'face',
      a: SPEAKER,
      p: SPEAKER,
      s: SWELL,
      shapes: [
        {
          d: poly([[SPEAKER[0] - 44, SPEAKER[1] - 22], [SPEAKER[0] - 16, SPEAKER[1] - 22], [SPEAKER[0] + 14, SPEAKER[1] - 50], [SPEAKER[0] + 14, SPEAKER[1] + 50], [SPEAKER[0] - 16, SPEAKER[1] + 22], [SPEAKER[0] - 44, SPEAKER[1] + 22]], 8),
          fill: 'main',
          depth: 0.8,
        },
      ],
    },
    soundWave('face', WAVES, 34, BEATS),
    soundWave('face', WAVES, 64, BEATS, 3),
    glow('root', [-216, -196], 18, popIn(DONE + 4, 150)),
    glow('root', [-216, 176], 14, popIn(DONE + 10, 156)),
  ],
}

export default screenReader
