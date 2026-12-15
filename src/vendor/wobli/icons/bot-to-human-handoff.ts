// Bot to Human Handoff
import { ellipse, line, poly, rect } from '../engine.ts'
import { SNAP } from '../motions.ts'
import { EXT, FACE, LINE, botHead, bubble, glow, hit, popIn } from '../parts.ts'
import type { Icon, Shape, Track, Vec } from '../engine.ts'

// A chat panel with the bot on the left and a human agent on the right, offline. The conversation, a chat bubble under the bot,
// slides across along a handoff arrow to the agent; the agent takes it with a little bob, their status dot turns green and a
// typing bubble pops in, with a sparkle. After the hold the conversation slides back to the bot and the agent goes offline.
const BOT: Vec = [-92, -86] // the bot's head middle on the panel
const HUMAN: Vec = [92, -86] // the agent's head middle
const CHAT_AT: Vec = [-92, 20] // the conversation's middle under the bot
const ACROSS: Vec = [HUMAN[0] - BOT[0], 0]
const PASS = 14 // the conversation leaves the bot
const PASS_LEN = 26
const TAKEN = PASS + PASS_LEN // the agent takes it
const TYPING = TAKEN + 8
const BACK = 136
const OFFLINE = BACK + PASS_LEN
const SLIDE: Track<Vec> = [[PASS, [0, 0], SNAP], [TAKEN, ACROSS, 0], [BACK, ACROSS, SNAP], [BACK + PASS_LEN, [0, 0]]]
const DOT: Vec = [HUMAN[0] + 26, HUMAN[1] + 22]

const human = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, 36), fill: 'main', depth: 0.6 },
  { d: `M${x - 22} ${y + 26}A22 20 0 0 1 ${x + 22} ${y + 26}Z`, fill: 'white' },
  { d: ellipse(x, y - 6, 12), fill: 'white' },
]

const chat = (): ReadonlyArray<Shape> => {
  const [x, y] = [CHAT_AT[0] - 70, CHAT_AT[1] - 30]
  return [
    { d: bubble(x, y, 140, 60, 'left', 18), fill: 'white', depth: 0.6 },
    { d: line([x + 20, y + 22], [x + 116, y + 22]), line: 4 },
    { d: line([x + 20, y + 40], [x + 80, y + 40]), line: 4 },
  ]
}

const ARROW = poly([[-36, 92], [18, 92], [18, 80], [42, 100], [18, 120], [18, 108], [-36, 108]], 3)

const botToHumanHandoff: Icon = {
  name: 'bot-to-human-handoff',
  frames: 180,
  still: 104,
  line: LINE,
  extrude: EXT,
  layers: [
    { id: 'root', p: [250, 264], s: [98, 98], shapes: [] },
    {
      id: 'panel',
      parent: 'root',
      tilt: FACE,
      shapes: [
        { d: rect(-170, -160, 340, 316, 28), fill: 'white', depth: 1 },
        { d: rect(-156, -146, 128, 210, 18), fill: 'paper', depth: 0.2 },
        { d: rect(28, -146, 128, 210, 18), fill: 'paper', depth: 0.2 },
        ...botHead([BOT[0], BOT[1] + 6]),
        { d: ellipse(DOT[0], DOT[1], 10), fill: 'grey', depth: 0.3 },
      ],
    },
    { parent: 'panel', a: [HUMAN[0], HUMAN[1] + 36], p: [HUMAN[0], HUMAN[1] + 36], m: hit(TAKEN, [0, -8], 0.5), shapes: human(HUMAN) },
    { parent: 'panel', a: DOT, p: DOT, m: popIn(TAKEN, OFFLINE - 30), shapes: [{ d: ellipse(DOT[0], DOT[1], 10), fill: 'ok', depth: 0.3 }] },
    { parent: 'panel', a: [0, 100], p: [0, 100], m: popIn(PASS - 6, OFFLINE - 34), shapes: [{ d: ARROW, fill: 'gold', depth: 0.5 }] },
    { parent: 'panel', p: SLIDE, shapes: chat() },
    {
      parent: 'panel',
      a: [HUMAN[0], 82],
      p: [HUMAN[0], 82],
      m: popIn(TYPING, BACK - 4),
      shapes: [
        { d: rect(HUMAN[0] - 40, 66, 80, 34, 17), fill: 'tint', depth: 0.4 },
        ...[-18, 0, 18].map((dx): Shape => ({ d: ellipse(HUMAN[0] + dx, 83, 5), fill: 'ink', line: false })),
      ],
    },
    glow('root', [180, -190], 22, popIn(TYPING + 2, BACK - 10)),
    glow('root', [-200, -80], 15, popIn(TYPING + 8, BACK - 4)),
  ],
}

export default botToHumanHandoff
