// Picture-in-Picture
import { ellipse, pill, poly, rect } from '../engine.ts'
import { EXT, FACE, LINE, PHONE_SCREEN, glow, outAndBack, phoneBody, popIn, popScale } from '../parts.ts'
import type { Icon, Layer, Shape, Vec } from '../engine.ts'

// A phone lies on the table playing a video full screen. The home bar flicks up under a swipe and the video shrinks into a
// small floating window in the bottom right corner, the picture riding inside it; the home screen's apps pop up behind it,
// row by row. After the hold the window sinks under a tap and grows back to full screen the way it came, the apps going first.
const FULL = rect(-62, -124, 124, 236, 16) // the video window, full screen
const MINI = rect(-4, 52, 66, 48, 10) // and floating in the corner
const PIC = { w: 124, h: 80 } // the picture, centred in the full window
const MINI_MID: Vec = [29, 76]
const MINI_SCALE = 50

const SWIPE = 6 // the home bar flicks up
const SHRINK = 12 // the video starts to shrink
const LEN = 30
const APPS = SHRINK + 10 // the first app pops up
const TAP = 128 // the window sinks under a tap
const GROW = TAP + 8 // and grows back
const GROW_LEN = 30

// the home screen: three rows of three, then a row of two that leaves the window its corner
const APP_FILLS: ReadonlyArray<Shape['fill']> = ['main', 'gold', 'white', 'ok', 'white', 'main', 'gold', 'main', 'ok', 'white', 'gold']
const APP_AT: ReadonlyArray<Vec> = [...[-104, -58, -12].flatMap((y) => [-44, 0, 44].map((x): Vec => [x, y])), [-44, 34] as Vec, [0, 34] as Vec]
const app = ([x, y]: Vec, i: number): Layer => ({
  parent: 'screen',
  a: [x, y],
  p: [x, y],
  s: popScale(APPS + Math.floor(i / 3) * 5 + (i % 3) * 2, TAP - 8 + (APP_FILLS.length - 1 - i)),
  shapes: [{ d: rect(x - 16, y - 16, 32, 32, 9), fill: APP_FILLS[i], depth: 0.4 }],
})

const pictureInPicture: Icon = {
  name: 'picture-in-picture',
  frames: 180,
  still: 96,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 254], s: [112, 112], shapes: [] },
    { parent: 'root', tilt: FACE, shapes: phoneBody(32, 'deep') },
    { id: 'screen', parent: 'root', tilt: FACE, shapes: [{ d: PHONE_SCREEN(22), fill: 'tint' }] },
    ...APP_AT.map(app),
    // the video window: sinks under the tap, its outline morphing between full screen and the corner
    {
      id: 'video',
      parent: 'screen',
      a: MINI_MID,
      p: MINI_MID,
      s: outAndBack<Vec>([100, 100], [90, 90], TAP, 5, TAP + 6, 5),
      shapes: [{ d: outAndBack(FULL, MINI, SHRINK, LEN, GROW, GROW_LEN), fill: 'deep', depth: 0.3 }],
    },
    // the picture rides inside it, shrinking with it
    {
      id: 'picture',
      parent: 'video',
      clip: 'video',
      a: [0, 0],
      p: outAndBack<Vec>([0, -6], MINI_MID, SHRINK, LEN, GROW, GROW_LEN),
      s: outAndBack<Vec>([100, 100], [MINI_SCALE, MINI_SCALE], SHRINK, LEN, GROW, GROW_LEN),
      shapes: [
        { d: rect(-PIC.w / 2, -PIC.h / 2, PIC.w, PIC.h), fill: 'white', line: false },
        { d: ellipse(28, -14, 13), fill: 'gold' },
        { d: poly([[-PIC.w / 2, PIC.h / 2], [-PIC.w / 2, 14], [-18, -6], [10, 14], [36, 2], [PIC.w / 2, 18], [PIC.w / 2, PIC.h / 2]], [0, 0, 8, 6, 8, 0, 0]), fill: 'main' },
      ],
    },
    { parent: 'video', shapes: [{ d: outAndBack(FULL, MINI, SHRINK, LEN, GROW, GROW_LEN), line: LINE }] }, // the window's edge, over the picture
    // the home bar: flicks up under the swipe
    { parent: 'screen', p: outAndBack<Vec>([0, 0], [0, -14], SWIPE, 6, SWIPE + 8, 8), shapes: [{ d: pill(-30, 118, 60, 9), fill: 'white', line: 3 }] },
    glow('root', [150, -110], 22, popIn(SHRINK + LEN, TAP - 10)),
    glow('root', [-150, 120], 14, popIn(SHRINK + LEN + 6, TAP - 6)),
  ],
}

export default pictureInPicture
