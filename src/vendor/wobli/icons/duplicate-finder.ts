// Duplicate Finder
import { ellipse } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, numeral, outAndBack, outIn, popIn, sheet } from '../parts.ts'
import type { Icon, Layer, Motion, Vec } from '../engine.ts'

// Two identical files sit apart under a count of 2. They slide together, the right one a beat behind, and on the frame
// they meet the back copy squashes away into the front one while the count rolls from 2 to 1. After a hold the copy
// pops back out of the original, the count rolls back to 2 and both slide home on the mirror of the way they came.
const SPREAD = 92
const GATHER = 10 // the left file leaves
const LAG = 5 // the right file follows
const TRAVEL = 30
const MERGE = GATHER + LAG + TRAVEL // they meet
const SPLIT = 124 // the copy comes back
const BADGE: Vec = [28, -150]
const DIGIT = { w: 20, h: 32 }

// a file that slides to the middle and later retraces its way home; `squash` pops the copy away while they are one
const file = (x: number, lag: number, squash?: Motion): Layer => ({
  parent: 'face',
  a: [x, 0],
  p: [x, 0],
  m: [{ p: outAndBack<Vec>([0, 0], [-x, 0], GATHER + lag, TRAVEL, SPLIT + 8 - lag, TRAVEL) }, ...(squash ? [squash] : [])],
  shapes: sheet(118, 152, 'main', 'img', x),
})

const digit = (n: number) => numeral(n, BADGE[0] - DIGIT.w / 2, BADGE[1] - DIGIT.h / 2, DIGIT.w, DIGIT.h)

const duplicateFinder: Icon = {
  name: 'duplicate-finder',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [252, 290], s: [124, 124], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the copy, behind: squashes into the original as they meet and pops back out of it before they part
    file(SPREAD, LAG, outIn(MERGE - 4, SPLIT - 2)),
    file(-SPREAD, 0),
    // the count, rolling 2 to 1 on the frame the copies meet
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      m: { s: outAndBack<Vec>([100, 100], [114, 114], MERGE - 6, 10, MERGE + 4, 14) },
      shapes: [
        { d: ellipse(BADGE[0], BADGE[1], 34), fill: 'gold', depth: 0.7 },
        { d: [[MERGE - 2, digit(2), SNAP], [MERGE + 8, digit(1), 0], [SPLIT, digit(1), SNAP], [SPLIT + 10, digit(2)]], line: 7 },
      ],
    },
    glow('root', [150, -170], 22, popIn(MERGE + 8, SPLIT - 14)),
    glow('root', [-156, -40], 15, popIn(MERGE + 14, SPLIT - 8)),
  ],
}

export default duplicateFinder
