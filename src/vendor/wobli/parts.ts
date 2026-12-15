// Shared parts for the idea bank stickers: line weight, the house view, sparkles, badges, devices and sheets.
import { VIEWS, arc, ellipse, line, onFace, pill, poly, rect, spark, star } from './engine.ts'
import { EASY, IN, SOFT, glint, spring, twinkle } from './motions.ts'
import type { Layer, Motion, Shape, Track, Vec } from './engine.ts'

export const LINE = 5
export const { tilt: FACE, extrude: EXT } = VIEWS.right

// a white sparkle riding a parent, popped by whatever motion it is given
export const glow = (parent: string, p: Vec, r: number, m: Motion | ReadonlyArray<Motion>, extra: { ip?: number; op?: number } = {}): Layer => ({
  parent,
  a: p,
  p,
  m,
  ...extra,
  shapes: [{ d: spark(p[0], p[1], r), fill: 'white' }],
})

// pops in at a, out at b
export const popIn = (a: number, b: number): ReadonlyArray<Motion> => [twinkle(a), twinkle(b, true)]
// pops out at a, back in at b
export const outIn = (a: number, b: number): Motion => ({ s: [...(twinkle(a, true).s ?? []), ...(twinkle(b).s ?? [])] })
// a phone or watch buzz: quick rocks on the easy ease, settling home
export const buzz = (start: number, amp = 3, n = 4): Motion => ({
  r: [[start, 0, EASY], ...Array.from({ length: n }, (_, i) => [start + 3 + i * 4, (i % 2 ? -amp : amp) * (1 - i / (n + 1)), EASY] as const), [start + 3 + n * 4, 0]],
})
// a ring wave swelling out from a centre, on the glint keys
export const wave = (parent: string, c: Vec, r: number, start: number, from = -70, to = -20): Layer => ({
  parent,
  a: c,
  p: c,
  m: glint(start, 100),
  shapes: [
    { d: arc(c[0], c[1], r, from, to), round: true },
    { d: arc(c[0], c[1], r, from + 180, to + 180), round: true },
  ],
})

export const check = ([x, y]: Vec, r: number) => line([x - r * 0.45, y + r * 0.02], [x - r * 0.12, y + r * 0.34], [x + r * 0.48, y - r * 0.32])
export const checkBadge = (c: Vec, r: number, depth = 0.7): ReadonlyArray<Shape> => [{ d: ellipse(c[0], c[1], r), fill: 'ok', depth }, { d: check(c, r), line: Math.max(5, r * 0.17) }]

/** A sound wave: an arc opening to the right about c that flashes out from 60% to full size on each beat. Stack two or
 * three radii with a small lag each so the outer ones follow the inner. */
export const soundWave = (parent: string, c: Vec, r: number, beats: ReadonlyArray<number>, lag = 0): Layer => ({
  parent,
  a: c,
  p: c,
  s: beats.flatMap((t) => outAndBack<Vec>([60, 60], [100, 100], t + lag, 4, t + lag + 4, 4)),
  ip: beats[0] + lag,
  op: beats[beats.length - 1] + lag + 9,
  shapes: [{ d: arc(c[0], c[1], r, -50, 50), line: 9, round: true }],
})

/** The letters A a about c, drawn in ink strokes: the mark for a text or font setting. About 52 wide and 30 tall. */
export const aaGlyph = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: line([x - 26, y + 14], [x - 12, y - 16], [x + 2, y + 14]), line: 6, round: true },
  { d: line([x - 20, y + 3], [x - 4, y + 3]), line: 5, round: true },
  { d: ellipse(x + 16, y + 7, 8), line: 5 },
  { d: line([x + 24, y - 2], [x + 24, y + 15]), line: 5, round: true },
]

/** checkBadge's opposite: a red disc with a cross on it, for a failure. */
export const crossBadge = ([x, y]: Vec, r: number, depth = 0.6): ReadonlyArray<Shape> => [
  { d: ellipse(x, y, r), fill: 'hot', depth },
  { d: line([x - r * 0.36, y - r * 0.36], [x + r * 0.36, y + r * 0.36]), line: 8, round: true },
  { d: line([x + r * 0.36, y - r * 0.36], [x - r * 0.36, y + r * 0.36]), line: 8, round: true },
]

// the screen pointer, tip at x y
export const CURSOR = (x: number, y: number) => poly([[x, y], [x, y + 66], [x + 17, y + 52], [x + 29, y + 78], [x + 43, y + 72], [x + 31, y + 46], [x + 52, y + 46]], 3)

// a file sheet with a folded corner and a coloured tag
export const sheet = (w: number, h: number, tag: Shape['fill'], kind: 'doc' | 'img' | 'pdf' = 'doc', cx = 0, cy = 0): ReadonlyArray<Shape> => {
  const [x, y] = [cx - w / 2, cy - h / 2]
  const fold = Math.min(w, h) * 0.26
  return [
    { d: poly([[x, y], [x + w - fold, y], [x + w, y + fold], [x + w, y + h], [x, y + h]], [8, 2, 2, 8, 8]), fill: 'white', depth: 0.35 },
    { d: poly([[x + w - fold, y], [x + w - fold, y + fold], [x + w, y + fold]], 2), fill: 'grey' },
    { d: rect(x + w * 0.16, y + h - h * 0.24, w * 0.4, h * 0.13, 4), fill: tag },
    ...(kind === 'img'
      ? [{ d: poly([[x + w * 0.16, y + h * 0.62], [x + w * 0.4, y + h * 0.3], [x + w * 0.58, y + h * 0.5], [x + w * 0.7, y + h * 0.4], [x + w * 0.84, y + h * 0.62]], 3), fill: tag }]
      : kind === 'pdf'
        ? [{ d: rect(x + w * 0.16, y + h * 0.22, w * 0.5, h * 0.2, 4), fill: tag }, { d: line([x + w * 0.16, y + h * 0.56], [x + w * 0.8, y + h * 0.56]) }]
        : [{ d: line([x + w * 0.16, y + h * 0.3], [x + w * 0.62, y + h * 0.3]) }, { d: line([x + w * 0.16, y + h * 0.5], [x + w * 0.8, y + h * 0.5]) }]),
  ] as ReadonlyArray<Shape>
}

// one upright plane: lid with its display, keyboard deck below, like the calendar is one leaned silhouette
export const LAP = { x: -106, y: -156, w: 212, h: 136 }
export const laptop = (body: Shape['fill'] = 'deep'): ReadonlyArray<Shape> => [
  { d: rect(-122, -172, 244, 168, 18), fill: body, depth: 1 },
  { d: rect(LAP.x, LAP.y, LAP.w, LAP.h, 8), fill: 'tint' },
  { d: poly([[-128, -6], [128, -6], [156, 34], [-156, 34]], 8), fill: 'grey', depth: 1 },
  { d: pill(-34, 8, 68, 14), fill: 'white' },
]

// a phone body: side keys, slab, screen drawn separately so things can clip to it
export const phoneBody = (r = 32, color: Shape['fill'] = 'deep'): ReadonlyArray<Shape> => [
  ...[-90, -40].map((y): Shape => ({ d: rect(-92, y, 16, 36, 5), fill: color, depth: 0.9 })),
  { d: rect(-84, -150, 168, 300, r), fill: color, depth: 0.9 },
]
export const PHONE_SCREEN = (r = 22) => rect(-70, -136, 140, 272, r)

// ── Motion rules every illustration shares. Change one here and all of them follow. ─────────────────────────────────────────
//
// What changed from the first drawings (src/icons.ts), and why:
// - Tap and hover driven changes never overshoot: they go out on SOFT and come home on IN, its mirror, so the way back retraces
//   the way out (spatial consistency). The baked spring is kept for moments with momentum only: a thrown file, a card hitting a reader.
// - Things grow out of the thing that made them: the iPhone banner unfolds from the Dynamic Island and folds back into it, files
//   rise out of the folder and sink back in the order they left, last out first home.
// - Feedback lands on the cause: the folder lifts the moment the pointer arrives, the phone buzzes on the frame the banner lands,
//   the reply button sinks under the finger before the ripple, the reader takes the hit on the frame the card touches.
// - Restraint: fewer trail dots, one or two sparkles on the beat, a long still hold after the action.

/** A point or a move along the house face, in the untilted parent's space. */
export const facePoint = (x: number, y: number): Vec => onFace(FACE, [x, y])

/** Out to `to` on SOFT over `len`, hold, home on IN (SOFT's mirror) from `back` over `blen`: the path home retraces the path out. */
export function outAndBack<T>(rest: T, to: T, out: number, len: number, back: number, blen = len): Track<T> {
  return [[out, rest, SOFT], [out + len, to, 0], [back, to, IN], [back + blen, rest]]
}

/** Scale keys that pop in at `a` and out at `b`. */
export const popScale = (a: number, b: number): Track<Vec> => [...(twinkle(a).s ?? []), ...(twinkle(b, true).s ?? [])]

// ── Pieces more than one illustration draws. Moved here from the icons that first needed them. ──────────────────────────────

/** A chat bubble path, box from x y, with its tail under the bottom left or bottom right corner. */
export const bubble = (x: number, y: number, w: number, h: number, tail: 'left' | 'right' = 'left', r = 24): string => {
  const R = [r, r, r, 3, 4, 3, r]
  return tail === 'left'
    ? poly([[x, y], [x + w, y], [x + w, y + h], [x + 46, y + h], [x + 6, y + h + 30], [x + 18, y + h], [x, y + h]], R)
    : poly([[x, y], [x + w, y], [x + w, y + h], [x + w - 18, y + h], [x + w - 6, y + h + 30], [x + w - 46, y + h], [x, y + h]], R)
}

/** A padlock shackle: an arch `w` wide of bar thickness `bar`, legs ending at `y`, arch starting `rise` above them. */
export const shackle = (w: number, bar: number, y: number, rise: number): string => {
  const [o, i] = [w / 2, w / 2 - bar]
  return `M${-o} ${y}L${-o} ${y - rise}A${o} ${o} 0 0 1 ${o} ${y - rise}L${o} ${y}L${i} ${y}L${i} ${y - rise}A${i} ${i} 0 0 0 ${-i} ${y - rise}L${-i} ${y}Z`
}

/** A map pin teardrop with its tip at x y, at scale k (k 1 is 192 wide, 256 tall). */
export const mapPin = (x: number, y: number, k: number): string => {
  const [r, w, top] = [96 * k, 24 * k, y - 160 * k]
  return `M${x} ${y}C${x - w} ${y - 42 * k} ${x - r} ${y - 96 * k} ${x - r} ${top}A${r} ${r} 0 0 1 ${x + r} ${top}C${x + r} ${y - 96 * k} ${x + w} ${y - 42 * k} ${x} ${y}Z`
}

/** A gold coin slab centred on 0 0: rim ring and an ink star. */
export const coin = (r: number, depth = 0.6): ReadonlyArray<Shape> => [
  { d: ellipse(0, 0, r), fill: 'gold', depth },
  { d: ellipse(0, 0, r * 0.7) },
  { d: star(0, 1, r * 0.36, 0.46, 5, 2), fill: 'ink', line: false },
]

/** Takes a hit on frame `t`: knocked along `v`, then the spring brings it home. For things struck by something with momentum. */
export const hit = (t: number, v: Vec, pace = 0.7): Motion => ({ p: [[t - 2, [0, 0], IN], [t, v, 0], ...spring([0, 0], t, pace, v)] })

/**
 * A digit 0 to 9 as one ink stroke in the box x y w h. Every digit is the same 8 points, so any two morph into each other
 * (key `d` between two numerals to roll a count).
 */
export const numeral = (n: number, x: number, y: number, w: number, h: number): string => {
  const P: Record<string, Vec> = { tl: [0, 0], tr: [w, 0], ml: [0, h / 2], mr: [w, h / 2], bl: [0, h], br: [w, h] }
  const ONE: ReadonlyArray<Vec> = [[w * 0.15, h * 0.18], [w * 0.6, 0], [w * 0.6, h]]
  const KEYS: Record<number, ReadonlyArray<string>> = {
    0: ['tl', 'tr', 'br', 'bl', 'tl'],
    2: ['tl', 'tr', 'mr', 'ml', 'bl', 'br'],
    3: ['tl', 'tr', 'mr', 'ml', 'mr', 'br', 'bl'],
    4: ['tl', 'ml', 'mr', 'tr', 'mr', 'br'],
    5: ['tr', 'tl', 'ml', 'mr', 'br', 'bl'],
    6: ['tr', 'tl', 'bl', 'br', 'mr', 'ml'],
    7: ['tl', 'tr', 'br'],
    8: ['ml', 'tl', 'tr', 'mr', 'ml', 'bl', 'br', 'mr'],
    9: ['mr', 'ml', 'tl', 'tr', 'br', 'bl'],
  }
  const pts = n === 1 ? ONE : KEYS[n].map((k) => P[k])
  const full = [...pts, ...Array.from({ length: 8 - pts.length }, () => pts[pts.length - 1])]
  return line(...full.map(([px, py]): Vec => [x + px, y + py]))
}

/** A bell hanging from 0 -116, 244 wide: dome and lip as separate slabs so the lip reads as its own part. */
export const BELL = 'M-96 40C-94 -20 -80 -96 0 -98C80 -96 94 -20 96 40C108 46 120 54 122 66Q0 96 -122 66C-120 54 -108 46 -96 40Z'
export const BELL_LIP = 'M-122 66Q0 96 122 66A9 9 0 0 1 124 84Q0 116 -124 84A9 9 0 0 1 -122 66Z'

/** A price tag hanging point up: its tip at 0 34, 160 wide, bottom at 290. The string's hole sits at 0 84. */
export const PRICE_TAG = poly([[0, 34], [80, 104], [80, 290], [-80, 290], [-80, 104]], [10, 14, 18, 18, 14])

/** A shield centred on 0 0, 196 wide, point at the bottom; SHIELD_IN is its inset face. */
export const SHIELD = 'M0 -118C34 -96 64 -88 98 -90C102 -10 76 62 0 110C-76 62 -102 -10 -98 -90C-64 -88 -34 -96 0 -118Z'
export const SHIELD_IN = 'M0 -90C24 -74 46 -68 72 -68C72 -10 54 42 0 78C-54 42 -72 -10 -72 -68C-46 -68 -24 -74 0 -90Z'

/** One curling arrow round a disc at c: an arc of radius r from `from` to `to` degrees with a white head at `to`. Pair two for a renew sign. */
export const curl = ([cx, cy]: Vec, r: number, from: number, to: number): ReadonlyArray<Shape> => {
  const b = (to * Math.PI) / 180
  const tip: Vec = [cx + Math.cos(b) * r, cy + Math.sin(b) * r]
  const [tx, ty, nx, ny] = [-Math.sin(b), Math.cos(b), Math.cos(b), Math.sin(b)]
  return [
    { d: arc(cx, cy, r, from, to - 8), line: 9 },
    { d: poly([[tip[0] + tx * 18, tip[1] + ty * 18], [tip[0] - tx * 4 + nx * 16, tip[1] - ty * 4 + ny * 16], [tip[0] - tx * 4 - nx * 16, tip[1] - ty * 4 - ny * 16]], 2), fill: 'white', depth: 0.3 },
  ]
}

/** A switch with its left edge at x, centred on y: grey track, the on colour growing out from under the knob as it slides
 * across. Flips on at `on` over `len` frames and back off at `off`. */
export const TOGGLE = { w: 82, h: 40, knob: 15 }
export const toggle = (parent: string, x: number, y: number, on: number, len: number, off: number, color: Shape['fill'] = 'ok'): ReadonlyArray<Layer> => {
  const { w, h, knob } = TOGGLE
  const ty = y - h / 2
  return [
    {
      parent,
      shapes: [
        { d: pill(x, ty, w, h), fill: 'grey', depth: 0.3 },
        { d: outAndBack(pill(x, ty, h, h), pill(x, ty, w, h), on, len, off), fill: color, depth: 0.3 },
      ],
    },
    { parent, p: outAndBack<Vec>([0, 0], [w - h, 0], on, len, off), shapes: [{ d: ellipse(x + h / 2, y, knob), fill: 'white', depth: 0.5 }] },
  ]
}

/** A house standing on 0 0, `w` wide (60 by default): walls, roof and door, every part scaled together. */
export const house = (w = 60, depth = 0.6): ReadonlyArray<Shape> => {
  const k = w / 60
  return [
    { d: rect(-30 * k, -50 * k, 60 * k, 50 * k, 4), fill: 'white', depth },
    { d: poly([[-40 * k, -46 * k], [0, -84 * k], [40 * k, -46 * k]], [4, 6, 4]), fill: 'main', depth },
    { d: rect(-10 * k, -30 * k, 20 * k, 30 * k, 4), fill: 'deep', depth: depth / 2 },
  ]
}

/** A car seen side on, nose to the left, standing on 0 0: body, two windows, headlight and wheels. 326 long, roof at -150. */
export const CAR = { nose: -180, tail: 146, roof: -150, light: [-173, -71] as Vec, wheels: [-112, 84], axle: -38, wheel: 30 }
export const carSide = (body: Shape['fill'] = 'main'): ReadonlyArray<Shape> => [
  {
    d: poly([[-176, -40], [-176, -82], [-118, -98], [-76, -150], [44, -150], [90, -98], [146, -90], [146, -40]], [10, 14, 12, 16, 16, 12, 14, 10]),
    fill: body,
    depth: 1,
  },
  { d: poly([[-104, -102], [-70, -138], [-20, -138], [-20, -102]], [4, 8, 6, 4]), fill: 'tint', depth: 0.3 },
  { d: poly([[-6, -102], [-6, -138], [38, -138], [72, -102]], [4, 6, 8, 4]), fill: 'tint', depth: 0.3 },
  { d: rect(-180, -78, 14, 14, 4), fill: 'gold', depth: 0.3 },
  ...CAR.wheels.flatMap((x): ReadonlyArray<Shape> => [
    { d: ellipse(x, CAR.axle, CAR.wheel), fill: 'deep', depth: 0.6 },
    { d: ellipse(x, CAR.axle, 11), fill: 'white', line: 4 },
  ]),
]

/** The point r out from 0 0 at `deg`, clockwise from three o'clock: marks and needles round a dial. */
export const polar = (deg: number, r: number): Vec => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r]

/** A ring segment about 0 0 between radii r and R, from one angle to another, so a dial's bands can take a fill. */
export const sector = (r: number, R: number, from: number, to: number) => {
  const [a, b, c, d] = [polar(from, R), polar(to, R), polar(to, r), polar(from, r)]
  const big = to - from > 180 ? 1 : 0
  return `M${a[0]} ${a[1]}A${R} ${R} 0 ${big} 1 ${b[0]} ${b[1]}L${c[0]} ${c[1]}A${r} ${r} 0 ${big} 0 ${d[0]} ${d[1]}Z`
}

/** A ring segment about c that a needle can drive: drawn as two arcs that each stay under half a turn, so every sweep from
 * `from` to `to` shares one command list and one set of flags and can be keyed frame by frame. */
export const arcBand = ([cx, cy]: Vec, r: number, R: number, from: number, to: number) => {
  const mid = (from + to) / 2
  const [a, m, b, c, n, d] = [polar(from, R), polar(mid, R), polar(to, R), polar(to, r), polar(mid, r), polar(from, r)].map(([x, y]) => `${cx + x} ${cy + y}`)
  return `M${a}A${R} ${R} 0 0 1 ${m}A${R} ${R} 0 0 1 ${b}L${c}A${r} ${r} 0 0 0 ${n}A${r} ${r} 0 0 0 ${d}Z`
}

/** A page standing on the face with its top right corner folded over. PAGE is the contract-sized default. */
export type Page = { x: number; y: number; w: number; h: number; fold: number }
export const PAGE: Page = { x: -126, y: -170, w: 236, h: 316, fold: 46 }
export const page = ({ x, y, w, h, fold }: Page = PAGE, depth = 1): ReadonlyArray<Shape> => [
  { d: poly([[x, y], [x + w - fold, y], [x + w, y + fold], [x + w, y + h], [x, y + h]], [14, 3, 3, 14, 14]), fill: 'white', depth },
  { d: poly([[x + w - fold, y], [x + w - fold, y + fold], [x + w, y + fold]], 3), fill: 'grey' },
]

/** One rack server about 0 0, `w` by `h`: the box, its status light on the left and grille slits on the right. */
export const serverBox = (w = 132, h = 50, light: Shape['fill'] = 'ok'): ReadonlyArray<Shape> => [
  { d: rect(-w / 2, -h / 2, w, h, 12), fill: 'white', depth: 0.6 },
  { d: ellipse(-w / 2 + 20, 0, 7), fill: light, line: 4 },
  ...[0.18, 0.3, 0.42].map((k): Shape => ({ d: line([w * k, -h / 2 + 14], [w * k, h / 2 - 14]), line: 5 })),
]

/** One tier of a database cylinder about 0 y: a thick disc, a rim on the top cap, and a light on its band. Stack them
 * bottom first. DB is the size the first database was drawn at. */
export const DB = { rx: 62, ry: 24, tall: 2.5 }
export const dbTier = (y: number, top: boolean, light: Shape['fill'] = 'white', fill: Shape['fill'] = 'main'): ReadonlyArray<Shape> => [
  { d: ellipse(0, y, DB.rx, DB.ry), fill, depth: DB.tall },
  ...(top ? [{ d: ellipse(0, y, DB.rx * 0.6, DB.ry * 0.6) } as Shape] : []),
  { d: rect(-30, y + DB.ry + 14, 44, 14, 7), fill: light, depth: 0.3 },
]

/** A cloud slab about 0 0, 184 wide, its flat base at y 48. */
export const CLOUD = 'M-84 48A40 40 0 0 1 -87 -28A54 54 0 0 1 15 -57A48 48 0 0 1 93 -13A33 33 0 0 1 84 48Z'

/** Confetti thrown out from c on frame `at`: each bit springs to its offset, turning, a dot or a pill in its colour, staggered
 * in threes; they pop away from `leave`, three frames apart. */
export type Bit = readonly [Vec, Shape['fill'], number]
export const confetti = (parent: string, c: Vec, bits: ReadonlyArray<Bit>, at: number, leave: number): ReadonlyArray<Layer> =>
  bits.map(([v, fill, turn], i): Layer => {
    const t = at + (i % 3) * 3
    return {
      parent,
      a: c,
      p: c,
      m: [{ p: spring(v, t, 0.6), r: [[t, 0, EASY], [t + 40, turn]] }, ...popIn(t, leave + i * 3)],
      shapes: i % 2 ? [{ d: ellipse(c[0], c[1], 9), fill, depth: 0.4 }] : [{ d: pill(c[0] - 16, c[1] - 7, 32, 14), fill, depth: 0.4 }],
    }
  })

/** A bot's head about x y: a rounded square, two eyes and an antenna. Moved here from chatbot-replies. */
export const botHead = ([x, y]: Vec): ReadonlyArray<Shape> => [
  { d: line([x, y - 28], [x, y - 42]), line: 5 },
  { d: ellipse(x, y - 44, 7), fill: 'hot', depth: 0.4 },
  { d: rect(x - 28, y - 28, 56, 50, 14), fill: 'deep', depth: 0.8 },
  { d: ellipse(x - 11, y - 4, 7), fill: 'white', line: 4 },
  { d: ellipse(x + 11, y - 4, 7), fill: 'white', line: 4 },
]
