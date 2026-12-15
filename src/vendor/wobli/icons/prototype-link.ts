// Prototype Link
import { ellipse, line, pill, poly, rect } from '../engine.ts'
import { CURSOR, EXT, FACE, LINE, facePoint, glow, outAndBack, popIn, popScale, wave } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// Two screens of a prototype stand side by side. A link draws itself out of the button on the first screen and curves over
// to the second, its arrowhead landing on the edge, and a play badge pops between them. The pointer comes in and taps the
// button, which sinks under it; on the release a ring leaves the button and the second screen springs forward. After the
// hold the badge and arrowhead go and the link draws back into the button.
const SCREENS = [-118, 118] // each screen's centre x
const SCREEN = { w: 156, h: 236 }
const HOT: Vec = [SCREENS[0] + 6, 70] // the button on the first screen
const HOT_W = 96
const FROM: Vec = [HOT[0] + HOT_W / 2, HOT[1]] // the link leaves the button's right end
const TO: Vec = [SCREENS[1] - SCREEN.w / 2 - 14, -54] // and lands on the second screen's left edge
const LINK = `M${FROM[0]} ${FROM[1]}C${FROM[0] + 60} ${FROM[1]} ${TO[0] - 70} ${TO[1]} ${TO[0]} ${TO[1]}`
const BADGE: Vec = [0, -176]

const DRAW = 14 // the link starts drawing
const DRAW_LEN = 24
const LANDED = DRAW + DRAW_LEN // the arrowhead lands
const PLAY = LANDED + 8 // the badge pops
const TAP = 70 // the pointer presses the button
const RELEASE = TAP + 6 // the ring, and the second screen springs forward
const CLEAR = 130 // badge and arrowhead go
const UNDRAW = CLEAR + 8 // the link draws back into the button

const TRIM: Track<number> = outAndBack(0, 1, DRAW, DRAW_LEN, UNDRAW, 16)
const TIP = facePoint(HOT[0] + 10, HOT[1] + 6) // the pointer's tip on the button
const POINTER_FROM: Vec = [-96, 36]

const screen = (x: number): ReadonlyArray<Shape> => [
  { d: rect(x - SCREEN.w / 2, -SCREEN.h / 2, SCREEN.w, SCREEN.h, 26), fill: 'white', depth: 1 },
  { d: pill(x - 26, -SCREEN.h / 2 + 14, 52, 10), fill: 'ink', line: false },
  { d: line([x - 54, -SCREEN.h / 2 + 52], [x + 20, -SCREEN.h / 2 + 52]), line: 7, round: true },
]

const prototypeLink: Icon = {
  name: 'prototype-link',
  frames: 180,
  still: 124,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 262], s: [92, 92], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the first screen: a heading, two lines and the button the link leaves from
    { parent: 'face', shapes: [...screen(SCREENS[0]), ...[-20, 6].map((y, i): Shape => ({ d: line([SCREENS[0] - 54, y], [SCREENS[0] + (i ? 20 : 50), y]), line: 5, round: true }))] },
    {
      parent: 'face',
      p: outAndBack<Vec>([0, 0], [-1, 5], TAP, 5, RELEASE, 6),
      shapes: [{ d: pill(HOT[0] - HOT_W / 2, HOT[1] - 20, HOT_W, 40), fill: 'main', depth: 0.6 }],
    },
    wave('root', facePoint(...HOT), 76, RELEASE, -40, 10),
    // the second screen springs forward on the release
    {
      parent: 'face',
      a: [SCREENS[1], 0],
      p: [SCREENS[1], 0],
      s: outAndBack<Vec>([100, 100], [108, 108], RELEASE, 8, RELEASE + 10, 14),
      shapes: [
        ...screen(SCREENS[1]),
        { d: rect(SCREENS[1] - 54, -40, 108, 84, 14), fill: 'tint', depth: 0.2 },
        { d: poly([[SCREENS[1] - 40, 34], [SCREENS[1] - 8, 0], [SCREENS[1] + 12, 18], [SCREENS[1] + 40, 34]], [3, 5, 5, 3]), fill: 'gold', depth: 0.2 },
        { d: line([SCREENS[1] - 54, 72], [SCREENS[1] + 30, 72]), line: 5, round: true },
      ],
    },
    // the link and its arrowhead
    { parent: 'face', shapes: [{ d: LINK, line: 7, round: true, trim: TRIM }] },
    { parent: 'face', a: TO, p: TO, s: popScale(LANDED, CLEAR + 2), shapes: [{ d: poly([[TO[0] + 8, TO[1]], [TO[0] - 14, TO[1] - 13], [TO[0] - 14, TO[1] + 13]], 3), fill: 'ink', line: false }] },
    {
      parent: 'face',
      a: BADGE,
      p: BADGE,
      s: popScale(PLAY, CLEAR),
      shapes: [
        { d: ellipse(BADGE[0], BADGE[1], 34), fill: 'gold', depth: 0.7 },
        { d: poly([[BADGE[0] - 9, BADGE[1] - 15], [BADGE[0] + 15, BADGE[1]], [BADGE[0] - 9, BADGE[1] + 15]], 3), fill: 'white' },
      ],
    },
    // the pointer: glides in, taps the button, glides away
    {
      parent: 'root',
      p: TIP,
      ip: TAP - 26,
      op: RELEASE + 48,
      m: [{ p: outAndBack<Vec>(POINTER_FROM, [0, 0], TAP - 22, 20, RELEASE + 10, 20) }, { s: popScale(TAP - 26, RELEASE + 16) }],
      shapes: [{ d: CURSOR(0, 0), fill: 'white', depth: 0.5 }],
    },
    glow('root', [200, -200], 20, popIn(RELEASE + 6, CLEAR - 6)),
    glow('root', [-220, -150], 15, popIn(RELEASE + 12, CLEAR)),
  ],
}

export default prototypeLink
