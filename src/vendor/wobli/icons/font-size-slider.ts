// Font Size Slider
import { ellipse, line, pill, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, popIn } from '../parts.ts'
import type { Icon, Key, Track, Vec } from '../engine.ts'

// A text settings card: a big sample "Aa" over a size slider. The knob slides right and the sample grows; it slides back past
// where it started and the sample shrinks small; then it returns to the middle and the sample settles to its first size. The
// filled part of the track follows the knob all the way.
const CARD = { x: -150, y: -170, w: 300, h: 330 }
const SAMPLE: Vec = [0, -24] // the sample's baseline centre
const TRACK = { x: -112, y: 98, w: 224 }
const MID = 0.5 // where the knob rests, as a share of the track
const BIG = 0.9
const SMALL = 0.12
const SIZE = (share: number) => 64 + share * 66 // the sample's scale, percent, for a knob position
const STOPS: ReadonlyArray<readonly [number, number]> = [
  [12, MID],
  [36, BIG],
  [70, BIG],
  [100, SMALL],
  [130, SMALL],
  [152, MID],
]
const knobX = (share: number) => TRACK.x + share * TRACK.w
const track = <T,>(f: (share: number) => T): Track<T> => STOPS.map(([t, share], i): Key<T> => [t, f(share), i % 2 === 0 ? SNAP : 0])
const SIZE_TRACK = track((s): Vec => [SIZE(s), SIZE(s)])
const KNOB_TRACK = track((s): Vec => [(s - MID) * TRACK.w, 0])
const FILL_TRACK = track((s): Vec => [s * 100, 100])

const fontSizeSlider: Icon = {
  name: 'font-size-slider',
  frames: 180,
  still: 50,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 258], s: [98, 98], shapes: [] },
    {
      id: 'face',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(CARD.x, CARD.y, CARD.w, CARD.h, 28), fill: 'white', depth: 1 },
        { d: line([CARD.x + 26, CARD.y + 30], [CARD.x + 120, CARD.y + 30]), line: 7, round: true },
        { d: line([CARD.x + 26, 46], [CARD.x + CARD.w - 26, 46]), line: 4, round: true },
        { d: line([CARD.x + 26, 66], [CARD.x + 170, 66]), line: 4, round: true },
        // the small and large A at the slider's ends
        { d: line([TRACK.x - 26, TRACK.y + 6], [TRACK.x - 20, TRACK.y - 8], [TRACK.x - 14, TRACK.y + 6]), line: 4, round: true },
        { d: line([TRACK.x + TRACK.w + 12, TRACK.y + 10], [TRACK.x + TRACK.w + 22, TRACK.y - 12], [TRACK.x + TRACK.w + 32, TRACK.y + 10]), line: 5, round: true },
        { d: pill(TRACK.x, TRACK.y - 7, TRACK.w, 14), fill: 'grey', depth: 0.2 },
      ],
    },
    // the filled part of the track: grows from the left end with the knob
    { parent: 'face', a: [TRACK.x, TRACK.y], p: [TRACK.x, TRACK.y], s: FILL_TRACK, shapes: [{ d: pill(TRACK.x, TRACK.y - 7, TRACK.w, 14), fill: 'main', depth: 0.2 }] },
    { parent: 'face', m: { p: KNOB_TRACK }, shapes: [{ d: ellipse(knobX(MID), TRACK.y, 18), fill: 'white', depth: 0.5 }] },
    // the sample: grows and shrinks about its baseline
    {
      parent: 'face',
      a: SAMPLE,
      p: SAMPLE,
      s: SIZE_TRACK,
      shapes: [
        { d: line([SAMPLE[0] - 64, SAMPLE[1]], [SAMPLE[0] - 36, SAMPLE[1] - 72], [SAMPLE[0] - 8, SAMPLE[1]]), line: 9, round: true },
        { d: line([SAMPLE[0] - 52, SAMPLE[1] - 24], [SAMPLE[0] - 20, SAMPLE[1] - 24]), line: 9, round: true },
        { d: ellipse(SAMPLE[0] + 32, SAMPLE[1] - 21, 21, 22), line: 9 },
        { d: line([SAMPLE[0] + 54, SAMPLE[1] - 44], [SAMPLE[0] + 54, SAMPLE[1]]), line: 9, round: true },
      ],
    },
    glow('root', [170, -170], 18, popIn(36, 64)),
    glow('root', [-180, -60], 13, popIn(100, 124)),
  ],
}

export default fontSizeSlider
