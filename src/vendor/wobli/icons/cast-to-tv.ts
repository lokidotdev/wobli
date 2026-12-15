// Cast to TV
import { arc, ellipse, poly, rect } from '../engine.ts'
import { IN, SOFT } from '../motions.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, facePoint, glow, hit, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Track, Vec } from '../engine.ts'

// A phone lies in front of a TV with the video playing on the phone. The phone flicks, the picture lifts off its screen and
// flies over in an arc to the TV, growing as it goes, and lands to fill the TV screen, which takes the hit; the phone shows
// the cast sign. After the hold the picture flies back the way it came and the cast sign goes.
const PHONE: Vec = [-150, 90] // the phone's centre, on the face
const TV: Vec = [70, -60] // the TV screen's centre, on the face
const PIC = { w: 220, h: 130 } // the picture at full size
const SMALL = 36 // its size on the phone, percent

const FLICK = 8 // the phone flicks
const FLY = FLICK + 6 // the picture lifts off
const LEN = 30
const LAND = FLY + LEN
const BACK = 128 // it flies back
const ARC = -80 // how high the flight rises at its middle

const FROM = facePoint(...PHONE)
const TO = facePoint(...TV)
const MID = LEN / 2
// the flight: along the line from phone to TV, and up and down over it, so together they arc
const ACROSS = outAndBack<Vec>([0, 0], [TO[0] - FROM[0], TO[1] - FROM[1]], FLY, LEN, BACK, LEN)
const UP: Track<Vec> = [
  [FLY, [0, 0], SOFT], [FLY + MID, [0, ARC], IN], [LAND, [0, 0], 0],
  [BACK, [0, 0], SOFT], [BACK + MID, [0, ARC], IN], [BACK + LEN, [0, 0]],
]

const picture = (): ReadonlyArray<Shape> => [
  { d: rect(-PIC.w / 2, -PIC.h / 2, PIC.w, PIC.h, 12), fill: 'tint', depth: 0.3 },
  { d: ellipse(56, -22, 18), fill: 'gold' },
  { d: poly([[-PIC.w / 2, PIC.h / 2], [-PIC.w / 2, 14], [-40, -14], [6, 14], [50, 0], [PIC.w / 2, 20], [PIC.w / 2, PIC.h / 2]], [12, 0, 10, 8, 10, 0, 12]), fill: 'main' },
]

const castSign = (): Layer => ({
  parent: 'phone',
  a: [0, 20],
  p: [0, 20],
  s: popScale(LAND - 4, BACK - 6),
  shapes: [
    { d: rect(-36, -10, 72, 52, 8), line: 6 },
    ...[16, 32].map((r): Shape => ({ d: arc(-36, 42, r, -90, 0), line: 6, round: true })),
  ],
})

const castToTv: Icon = {
  name: 'cast-to-tv',
  frames: 180,
  still: 100,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 254], s: [94, 94], shapes: [] },
    // the TV: one upright silhouette on its stand
    {
      parent: 'root',
      tilt: FACE,
      p: TO,
      m: hit(LAND, [0, 6], 0.6),
      shapes: [
        { d: rect(-30, 82, 60, 40, 6), fill: 'grey', depth: 0.6 },
        { d: rect(-80, 112, 160, 18, 8), fill: 'grey', depth: 0.6 },
        { d: rect(-136, -88, 272, 176, 20), fill: 'deep', depth: 1 },
        { d: rect(-PIC.w / 2 - 4, -PIC.h / 2 - 4, PIC.w + 8, PIC.h + 8, 14), fill: 'ink', line: false },
      ],
    },
    // the phone
    { id: 'phone', parent: 'root', tilt: FACE, p: FROM, s: [60, 60], m: hit(FLICK + 4, [0, -10], 0.5), shapes: [...phoneBody(32, 'deep'), { d: PHONE_SCREEN(22), fill: 'white' }] },
    castSign(),
    // the picture: lies on the phone, flies over to the TV and fills its screen
    {
      parent: 'root',
      tilt: FACE,
      p: FROM,
      m: [{ p: ACROSS }, { p: UP }],
      s: outAndBack<Vec>([SMALL, SMALL], [100, 100], FLY, LEN, BACK, LEN),
      shapes: picture(),
    },
    glow('root', [196, -190], 24, popIn(LAND + 2, BACK - 10)),
    glow('root', [-80, -150], 15, popIn(LAND + 8, BACK - 6)),
  ],
}

export default castToTv
