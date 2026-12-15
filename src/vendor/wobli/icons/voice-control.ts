// Voice Control
import { line, rect } from '../engine.ts'
import { SOFT } from '../motions.ts'
import { CURSOR, EXT, FACE, LINE, checkBadge, facePoint, glow, outAndBack, popIn, popScale, soundWave } from '../parts.ts'
import type { Icon, Key, Layer, Shape, Track, Vec } from '../engine.ts'

// A window with three buttons, and a mic below it. The mic speaks: it swells on each beat and sound waves flash out. Then
// the pointer glides by itself to the button it was told and clicks it; the button lights green with a check. The mic
// speaks again and the pointer goes to the next button and clicks that too. After the hold both buttons go out and the
// pointer drifts back to where it started.
const WIN = { x: -206, y: -186, w: 376, h: 210 }
const TILES: ReadonlyArray<Vec> = [
  [-136, -70],
  [-18, -70],
  [100, -70],
]
const TILE = { w: 96, h: 92 }
const MIC: Vec = [-150, 136]
const WAVES: Vec = [MIC[0] + 44, MIC[1] - 20]

// each command: when the mic speaks, and which button it names
const SAYS: ReadonlyArray<readonly [number, number]> = [
  [8, 1],
  [62, 2],
]
const beatsFor = (t: number) => [t + 2, t + 10, t + 18]
const BEATS = SAYS.flatMap(([t]) => beatsFor(t))
const MOVE = 26 // the pointer sets off this long after the mic starts
const GLIDE = 20
const clickAt = (t: number) => t + MOVE + GLIDE + 2
const RESET = 140 // the buttons go out and the pointer drifts home

const HOME: Vec = facePoint(30, 110)
const at = (i: number): Vec => facePoint(TILES[i][0] + 10, TILES[i][1] + 10)
const POINTER: Track<Vec> = [
  [0, HOME, 0],
  ...SAYS.flatMap(([t, i], k): Array<Key<Vec>> => [[t + MOVE, k ? at(SAYS[k - 1][1]) : HOME, SOFT], [t + MOVE + GLIDE, at(i), 0]]),
  [RESET + 4, at(SAYS[SAYS.length - 1][1]), SOFT],
  [RESET + 4 + GLIDE + 6, HOME],
]
const CLICKS: Track<Vec> = SAYS.flatMap(([t]) => outAndBack<Vec>([100, 100], [86, 86], clickAt(t), 3, clickAt(t) + 4, 5))
const SWELL: Track<Vec> = BEATS.flatMap((t) => outAndBack<Vec>([100, 100], [108, 108], t, 3, t + 3, 5))

const lit = (t: number, i: number, k: number): Layer => {
  const [x, y] = TILES[i]
  return {
    parent: 'face',
    a: [x, y],
    p: [x, y],
    s: popScale(clickAt(t) + 2, RESET + k * 4),
    shapes: [{ d: rect(x - TILE.w / 2, y - TILE.h / 2, TILE.w, TILE.h, 20), fill: 'ok', depth: 0.4 }, ...checkBadge([x, y], 26, 0.3)],
  }
}

const voiceControl: Icon = {
  name: 'voice-control',
  frames: 180,
  still: 124,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [264, 246], s: [90, 90], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(WIN.x, WIN.y, WIN.w, WIN.h, 24), fill: 'white', depth: 1 },
        ...TILES.map(([x, y]): Shape => ({ d: rect(x - TILE.w / 2, y - TILE.h / 2, TILE.w, TILE.h, 20), fill: 'tint', depth: 0.4 })),
        ...TILES.map(([x, y]): Shape => ({ d: line([x - 26, y + TILE.h / 2 + 22], [x + 26, y + TILE.h / 2 + 22]), line: 6, round: true })),
      ],
    },
    ...SAYS.map(([t, i], k) => lit(t, i, k)),
    // the mic: capsule, cradle and stand, swelling on each beat
    {
      parent: 'face',
      a: MIC,
      p: MIC,
      s: SWELL,
      shapes: [
        { d: rect(MIC[0] - 30, MIC[1] - 66, 60, 96, 30), fill: 'main', depth: 0.9 },
        { d: line([MIC[0] - 46, MIC[1] - 6], [MIC[0] - 46, MIC[1] + 12], [MIC[0] - 26, MIC[1] + 44], [MIC[0] + 26, MIC[1] + 44], [MIC[0] + 46, MIC[1] + 12], [MIC[0] + 46, MIC[1] - 6]), line: 8, round: true },
        { d: line([MIC[0], MIC[1] + 44], [MIC[0], MIC[1] + 66]), line: 8, round: true },
      ],
    },
    soundWave('face', WAVES, 30, BEATS),
    soundWave('face', WAVES, 58, BEATS, 3),
    { parent: 'root', p: POINTER, m: [{ s: CLICKS }], shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }] },
    glow('root', [-222, -206], 18, popIn(clickAt(SAYS[1][0]) + 6, RESET + 4)),
    glow('root', [214, 120], 14, popIn(clickAt(SAYS[1][0]) + 12, RESET + 10)),
  ],
}

export default voiceControl
