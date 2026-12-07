// Gull Rock: The Last Light — a tiny seeded random source so the game, its
// storm and its staged screenshots play the same way on every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fixed rain field: 90 drops, each with a start position and speed. */
export function makeRain(seed) {
  const rand = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < 90; i += 1) {
    drops.push({ x: rand() * 340, y: rand() * 300, speed: 260 + rand() * 220, len: 10 + rand() * 14 });
  }
  return drops;
}
