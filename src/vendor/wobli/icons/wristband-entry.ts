// Wristband Entry
import { ellipse, rect, ring } from '../engine.ts'
import { EXT, FACE, LINE, check, facePoint, glow, hit, outAndBack, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Shape, Vec } from '../engine.ts'

// A festival wristband comes in and taps the reader on the entry post. The post takes the touch, rings pulse out from the
// reader, its light turns green with a check and the gate arm swings open. The band pulls back the way it came; after the
// hold the light goes and the arm swings shut.
const POST: Vec = [50, -40] // the reader post's centre, on the face
const BAND: Vec = [-130, 20] // where the wristband waits, on the face
const TOUCH: Vec = [-40, -40] // where it taps the reader
const READER: Vec = [0, -70] // the reader pad, on the post

const COME = 8 // the band comes in
const COME_LEN = 18
const TAP = COME + COME_LEN // it touches the reader
const OK = TAP + 8 // the light turns green, the arm opens
const BACK = TAP + 14 // the band pulls back
const SHUT = 136

const MOVE = (() => {
  const [a, b] = [facePoint(...BAND), facePoint(...TOUCH)]
  return [b[0] - a[0], b[1] - a[1]] as Vec
})()

const wristbandEntry: Icon = {
  name: 'wristband-entry',
  frames: 180,
  still: OK + 30,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [258, 250], s: [96, 96], shapes: [] },
    // the post: reader pad and light, the arm hinged at its side
    {
      id: 'post',
      parent: 'root',
      tilt: FACE,
      p: facePoint(...POST),
      m: hit(TAP, [6, 2], 0.5),
      shapes: [
        { d: rect(-44, -130, 88, 260, 22), fill: 'deep', depth: 1 },
        { d: rect(-30, READER[1] - 40, 60, 80, 14), fill: 'grey', depth: 0.3 },
        { d: ellipse(READER[0], READER[1], 18), fill: 'white', line: 4 },
      ],
    },
    { parent: 'post', a: READER, p: READER, s: popScale(OK, SHUT), shapes: [{ d: ellipse(READER[0], READER[1], 22), fill: 'ok', depth: 0.3 }, { d: check(READER, 18), line: 5 }] },
    {
      parent: 'post',
      a: [44, 40],
      p: [44, 40],
      r: outAndBack(0, -80, OK + 2, 18, SHUT + 6, 18),
      shapes: [
        { d: rect(44, 28, 120, 24, 12), fill: 'white', depth: 0.5 },
        ...[72, 116].map((x): Shape => ({ d: rect(x, 28, 24, 24, 0), fill: 'main', line: 4 })),
        { d: ellipse(44, 40, 14), fill: 'grey', depth: 0.6 },
      ],
    },
    wave('root', facePoint(POST[0] + READER[0], POST[1] + READER[1]), 70, TAP, -150, -110),
    wave('root', facePoint(POST[0] + READER[0], POST[1] + READER[1]), 100, TAP + 6, -146, -114),
    // the wristband: a band standing on its edge with the chip on top, coming in to tap and going back
    {
      parent: 'root',
      tilt: FACE,
      p: facePoint(...BAND),
      m: { p: outAndBack<Vec>([0, 0], MOVE, COME, COME_LEN, BACK, COME_LEN) },
      shapes: [
        { d: ring(0, 0, 62, 44), fill: 'main', depth: 0.8 },
        { d: rect(-28, -76, 56, 34, 10), fill: 'gold', depth: 0.9 },
        { d: rect(-12, -66, 24, 14, 4), fill: 'white', line: 3 },
      ],
    },
    glow('root', [196, -190], 22, popIn(OK + 4, SHUT - 10)),
    glow('root', [-210, -60], 15, popIn(OK + 10, SHUT - 6)),
  ],
}

export default wristbandEntry
