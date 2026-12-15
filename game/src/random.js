// Deterministic seeded randomness.
//
// Both twins of a page must be pixel-identical except for the registered
// differences. Every scene therefore builds its decorative scatter (stars,
// windows, bubbles, flowers...) once from a fixed seed into plain arrays,
// and the painters only read those arrays. A painter branch that draws the
// "different" version of an object can never shift a random sequence,
// because no randomness is consumed while painting.

/** mulberry32: a small, fast, seedable PRNG with a 32-bit state. */
export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A scatter of `count` points inside a rectangle, from a fixed seed. */
export function scatter(seed, count, x, y, w, h) {
  const rng = makeRng(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: x + rng() * w, y: y + rng() * h, u: rng(), v: rng() });
  }
  return points;
}

/** `count` values in [0, 1) from a fixed seed. */
export function seededValues(seed, count) {
  const rng = makeRng(seed);
  const values = [];
  for (let i = 0; i < count; i++) values.push(rng());
  return values;
}

/** Pick one entry of `list` by a unit value u in [0, 1). */
export function pick(list, u) {
  return list[Math.min(list.length - 1, Math.floor(u * list.length))];
}

export function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
