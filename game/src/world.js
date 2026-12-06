// The world: planets, stations, asteroids and fuel pods, plus the
// discovery state. Nothing here is random at run time — the map is fixed,
// so a screenshot staged today matches the game a player opens.
import { WORLD, PLANETS, STATIONS, ASTEROID_BELTS, FUEL_PODS } from './config.js';
import { mulberry32 } from './random.js';

export function buildWorld() {
  const rng = mulberry32(WORLD.seed);

  const stars = [];
  for (let i = 0; i < 520; i++) {
    stars.push({
      x: rng() * WORLD.width,
      y: rng() * WORLD.height,
      r: 0.6 + rng() * 1.6,
      tw: rng() * Math.PI * 2,
    });
  }

  const asteroids = [];
  for (const belt of ASTEROID_BELTS) {
    for (let i = 0; i < belt.count; i++) {
      const a = rng() * Math.PI * 2;
      const rr = Math.sqrt(rng());
      asteroids.push({
        x: belt.x + Math.cos(a) * rr * belt.rx,
        y: belt.y + Math.sin(a) * rr * belt.ry,
        r: 9 + rng() * 16,
        spin: (rng() - 0.5) * 0.8,
        rot: rng() * Math.PI * 2,
        vx: (rng() - 0.5) * 6,
        vy: (rng() - 0.5) * 6,
      });
    }
  }

  return {
    width: WORLD.width,
    height: WORLD.height,
    stars,
    asteroids,
    planets: PLANETS.map((p) => ({ ...p, scanned: false, scanT: 0 })),
    stations: STATIONS.map((s) => ({ ...s })),
    pods: FUEL_PODS.map((p) => ({ ...p, taken: false })),
    time: 0,
  };
}

// The nearest unscanned planet within scan range of (x, y), or null.
export function planetInScanRange(world, x, y, range) {
  let best = null;
  let bestD = Infinity;
  for (const p of world.planets) {
    if (p.scanned) continue;
    const d = Math.hypot(p.x - x, p.y - y) - p.r;
    if (d < range && d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}

// The nearest station whose dock ring the ship is inside, or null.
export function stationInDockRange(world, x, y) {
  for (const s of world.stations) {
    if (Math.hypot(s.x - x, s.y - y) < s.r + 90) return s;
  }
  return null;
}
