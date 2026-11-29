// Share to Story
import { ellipse, line, pill, poly, rect, ring } from '../engine.ts'
import { IN, POP, SNAP } from '../motions.ts'
import { EXT, FACE, LINE, glow, hit, outAndBack, popIn, popScale } from '../parts.ts'
import type { Ease, Icon, Shape, Vec } from '../engine.ts'

// A post sits beside an empty story frame. Its share button sinks under the tap, and a copy of the post lifts off, shrinks and
// flies into the story frame, which takes it; the poster's ring pops on and the story's first progress bar starts to run.
// After a hold the copy shrinks away and the bar empties, so the story frame waits empty again.
const POST: Vec = [-92, 0] // the post's centre
const PW = 156
const PH = 236
const STORY = { x: 44, y: -176, w: 136, h: 352 }
const STORY_MID: Vec = [STORY.x + STORY.w / 2, STORY.y + STORY.h / 2 + 10]
const SHARE: Vec = [POST[0] + PW / 2 - 28, POST[1] + PH / 2 - 28]
const TAP = 10
const LIFT = TAP + 8 // the copy lifts off
const FLY = 24
const LAND = LIFT + FLY
const PLAY = LAND + 6 // the progress bar starts
const CLEAR = 132
const SMALL = 74 // the copy's scale in the story
const LINEAR: Ease = [0, 0, 1, 1]

// the post, drawn about its own centre
const post = (c: Vec): ReadonlyArray<Shape> => {
  const [x, y] = [c[0] - PW / 2, c[1] - PH / 2]
  return [
    { d: rect(x, y, PW, PH, 22), fill: 'white', depth: 0.8 },
    { d: rect(x + 12, y + 12, PW - 24, 130, 14), fill: 'tint', depth: 0.2 },
    { d: poly([[x + 24, y + 128], [x + 66, y + 70], [x + 94, y + 104], [x + 112, y + 86], [x + PW - 24, y + 128]], 4), fill: 'main' },
    { d: ellipse(x + PW - 40, y + 40, 12), fill: 'gold', line: 4 },
    { d: line([x + 18, y + 166], [x + PW - 30, y + 166]), line: 5, round: true },
    { d: line([x + 18, y + 188], [x + PW - 70, y + 188]), line: 5, round: true },
  ]
}

const shareToStory: Icon = {
  name: 'share-to-story',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [254, 262], s: [96, 96], shapes: [] },
    { id: 'face', parent: 'root', tilt: FACE, shapes: [] },
    // the story frame: a tall dark screen with its progress bars and the poster's avatar
    {
      id: 'story',
      parent: 'face',
      m: hit(LAND, [4, 4], 0.6),
      shapes: [
        { d: rect(STORY.x, STORY.y, STORY.w, STORY.h, 24), fill: 'deep', depth: 1 },
        ...[0, 1, 2].map((i): Shape => ({ d: pill(STORY.x + 14 + i * 38, STORY.y + 14, 32, 8), fill: 'grey', line: 3 })),
        { d: ellipse(STORY.x + 32, STORY.y + 46, 14), fill: 'white', line: 4 },
      ],
    },
    { parent: 'story', a: [STORY.x + 14, STORY.y + 18], p: [STORY.x + 14, STORY.y + 18], s: [[PLAY, [0, 100], LINEAR], [CLEAR, [100, 100], IN], [CLEAR + 12, [0, 100]]], shapes: [{ d: pill(STORY.x + 14, STORY.y + 14, 32, 8), fill: 'white', line: 3 }] },
    { parent: 'story', a: [STORY.x + 32, STORY.y + 46], p: [STORY.x + 32, STORY.y + 46], s: popScale(LAND + 2, CLEAR), shapes: [{ d: ring(STORY.x + 32, STORY.y + 46, 21, 15), fill: 'hot', depth: 0.3 }] },
    // the post and its share button
    { parent: 'face', shapes: post(POST) },
    {
      parent: 'face',
      m: { p: outAndBack<Vec>([0, 0], [0, 6], TAP - 2, 6, TAP + 6, 10) },
      shapes: [
        { d: ellipse(SHARE[0], SHARE[1], 20), fill: 'main', depth: 0.4 },
        { d: poly([[SHARE[0] - 9, SHARE[1] + 8], [SHARE[0] + 10, SHARE[1] - 9], [SHARE[0] - 2, SHARE[1] + 12]], 2), fill: 'white', line: 3 },
      ],
    },
    // the copy: lifts off the post, shrinks and flies into the story frame
    {
      parent: 'face',
      p: [[LIFT, POST, SNAP, [[0, -40], [-40, -30]]], [LAND, STORY_MID]],
      r: [[LIFT, 0, SNAP], [LIFT + FLY / 2, -8, SNAP], [LAND, 0]],
      s: [[LIFT - 6, [0, 0], POP], [LIFT, [104, 104], SNAP], [LAND, [SMALL, SMALL], 0], [CLEAR, [SMALL, SMALL], POP], [CLEAR + 10, [SMALL * 1.1, SMALL * 1.1], POP], [CLEAR + 30, [0, 0]]],
      shapes: post([0, 0]),
    },
    glow('root', [-200, -160], 20, popIn(LAND + 8, CLEAR - 16)),
    glow('root', [210, 60], 14, popIn(LAND + 14, CLEAR - 10)),
  ],
}

export default shareToStory
