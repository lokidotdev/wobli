// Tag a Friend
import { ellipse, line, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, glow, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A photo of two friends. Tracking corners pop in round the first face and a name tag pops up under it, its point on the
// chin; a beat later the second face gets its corners and its tag. After a hold the tags shrink away, last first, and the
// corners go after them.
const PHOTO = { x: -170, y: -150, w: 340, h: 270 }
const FACES: ReadonlyArray<{ c: Vec; body: Shape['fill']; tag: Shape['fill'] }> = [
  { c: [-66, -30], body: 'main', tag: 'hot' },
  { c: [74, -46], body: 'ok', tag: 'gold' },
]
const HEAD_R = 36
const FIND = 10 // the first corners close in
const STEP = 34
const TAG = 16 // the tag pops this long after its corners start
const CLEAR = 130
const find = (i: number) => FIND + i * STEP
const clear = (i: number) => CLEAR + (FACES.length - 1 - i) * 8

const person = ([x, y]: Vec, body: Shape['fill']): ReadonlyArray<Shape> => [
  { d: `M${x - 70} ${PHOTO.y + PHOTO.h}C${x - 70} ${y + 70} ${x - 40} ${y + 48} ${x} ${y + 48}C${x + 40} ${y + 48} ${x + 70} ${y + 70} ${x + 70} ${PHOTO.y + PHOTO.h}Z`, fill: body, depth: 0.3 },
  { d: ellipse(x, y, HEAD_R), fill: 'white', depth: 0.4 },
]

// four corner brackets round a face, popping in round it
const corners = ([x, y]: Vec, i: number): Layer => ({
  parent: 'face',
  a: [x, y],
  p: [x, y],
  s: popScale(find(i), clear(i) + 6),
  shapes: [-1, 1].flatMap((sx) => [-1, 1].map((sy): Shape => ({ d: line([x + sx * 50, y + sy * 24], [x + sx * 50, y + sy * 50], [x + sx * 24, y + sy * 50]), line: 6, round: true }))),
})

// the name tag: a pill with a point up to the chin, an avatar dot and a name line
const tag = ([x, y]: Vec, fill: Shape['fill'], i: number): Layer => {
  const top = y + 62
  return {
    parent: 'face',
    a: [x, top],
    p: [x, top],
    s: popScale(find(i) + TAG, clear(i)),
    shapes: [
      { d: poly([[x - 12, top + 12], [x, top], [x + 12, top + 12], [x + 54, top + 12], [x + 54, top + 50], [x - 54, top + 50], [x - 54, top + 12]], [3, 3, 3, 12, 12, 12, 12]), fill: 'white', depth: 0.6 },
      { d: ellipse(x - 32, top + 31, 10), fill, line: 4 },
      { d: line([x - 14, top + 31], [x + 38, top + 31]), line: 6, round: true },
    ],
  }
}

const tagAFriend: Icon = {
  name: 'tag-a-friend',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 256], s: [96, 96], shapes: [] },
    { id: 'photo', parent: 'root', tilt: FACE, shapes: [{ d: rect(PHOTO.x - 12, PHOTO.y - 12, PHOTO.w + 24, PHOTO.h + 24, 26), fill: 'white', depth: 1 }, { d: rect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, 16), fill: 'tint' }] },
    { id: 'photoClip', parent: 'root', tilt: FACE, shapes: [{ d: rect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, 16), fill: 'tint' }] },
    { parent: 'photoClip', clip: 'photoClip', shapes: FACES.flatMap(({ c, body }) => person(c, body)) },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    ...FACES.map(({ c }, i) => corners(c, i)),
    ...FACES.map(({ c, tag: fill }, i) => tag(c, fill, i)),
    glow('root', [-180, -180], 20, popIn(find(1) + TAG + 6, CLEAR - 16)),
    glow('root', [190, 120], 14, popIn(find(1) + TAG + 12, CLEAR - 10)),
  ],
}

export default tagAFriend
