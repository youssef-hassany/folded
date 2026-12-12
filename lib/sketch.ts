/**
 * Draws shapes the way a hand would: lines bow a little, corners overshoot and
 * never quite meet. Seeded, so server and browser always draw the same thing.
 */

type Point = readonly [number, number];

export function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function curve([x1, y1]: Point, [x2, y2]: Point, rand: () => number, amp: number) {
  const off = () => (rand() - 0.5) * 2 * amp;
  const at = (t: number): Point => [x1 + (x2 - x1) * t + off(), y1 + (y2 - y1) * t + off()];
  const [a, b] = [at(0.3), at(0.7)];
  return `C${r1(a[0])} ${r1(a[1])} ${r1(b[0])} ${r1(b[1])} ${r1(x2 + off() / 2)} ${r1(y2 + off() / 2)}`;
}

/** Pen outline. Each side is its own stroke, gone over `passes` times. */
export function outline(points: Point[], seed = 1, amp = 2, { closed = true, passes = 2 } = {}) {
  const rand = random(seed);
  let d = "";
  const sides = closed ? points.length : points.length - 1;
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < sides; i++) {
      const from = points[i];
      const to = points[(i + 1) % points.length];
      const start: Point = [from[0] + (rand() - 0.5) * amp, from[1] + (rand() - 0.5) * amp];
      d += `M${r1(start[0])} ${r1(start[1])}${curve(start, to, rand, amp)}`;
    }
  }
  return d;
}

/** One continuous wobbly shape, for colouring in. */
export function shape(points: Point[], seed = 1, amp = 2) {
  const rand = random(seed);
  let d = `M${points[0][0]} ${points[0][1]}`;
  points.forEach((point, i) => {
    d += curve(point, points[(i + 1) % points.length], rand, amp);
  });
  return `${d}Z`;
}

/** Back-and-forth shading strokes inside a box. */
export function hatch(x: number, y: number, w: number, h: number, gap = 8, seed = 1) {
  const rand = random(seed);
  let d = "";
  for (let i = 0; i * gap < w + h; i++) {
    const p = i * gap;
    const a: Point = [x + Math.min(p, w), y + Math.max(0, p - w)];
    const b: Point = [x + Math.max(0, p - h), y + Math.min(p, h)];
    const [from, to] = i % 2 ? [a, b] : [b, a];
    d += `${i ? "L" : "M"}${r1(from[0] + rand() * 3)} ${r1(from[1] + rand() * 3)}${curve(from, to, rand, 1.5)}`;
  }
  return d;
}

export const box = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
