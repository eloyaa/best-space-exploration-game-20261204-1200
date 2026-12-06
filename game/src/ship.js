// The salvage ship: thrust with inertia, drift, and a fuel tank that
// empties as you burn. The ship bounces softly off the map edge and takes
// hull damage from asteroid hits.
import { SHIP, WORLD } from './config.js';
import { clamp, turnToward } from './random.js';

export function newShip() {
  return {
    x: 1800,
    y: 1380, // just off Halcyon Station, facing up-map
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    hull: SHIP.maxHull,
    fuel: SHIP.maxFuel,
    credits: 40,
    thrusting: false,
    steerTarget: null, // {x, y} world point the mouse is holding, or null
  };
}

// One physics step. `keys` is the live key set; `dt` seconds.
// Returns true while the main thruster is burning.
export function stepShip(ship, keys, dt) {
  const up = keys.has('ArrowUp') || keys.has('KeyW');
  const down = keys.has('ArrowDown') || keys.has('KeyS');
  const left = keys.has('ArrowLeft') || keys.has('KeyA');
  const right = keys.has('ArrowRight') || keys.has('KeyD');

  if (left) ship.angle -= SHIP.turnRate * dt;
  if (right) ship.angle += SHIP.turnRate * dt;

  // Mouse steering: turn toward the held point and thrust when roughly aimed.
  let thrust = up;
  if (ship.steerTarget) {
    const want = Math.atan2(ship.steerTarget.y - ship.y, ship.steerTarget.x - ship.x);
    ship.angle += turnToward(ship.angle, want, SHIP.turnRate * dt);
    const d = Math.hypot(ship.steerTarget.x - ship.x, ship.steerTarget.y - ship.y);
    if (d > 60 && Math.abs(turnToward(ship.angle, want, Math.PI)) < 0.5) thrust = true;
    if (d <= 60) ship.steerTarget = null;
  }
  if (down) thrust = false; // brake: cut thrust and bleed speed

  ship.thrusting = false;
  if (thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
    ship.thrusting = true;
  }
  if (down) {
    ship.vx *= Math.max(0, 1 - 2.2 * dt);
    ship.vy *= Math.max(0, 1 - 2.2 * dt);
  }

  // Gentle drag, then a hard cap on speed.
  const drag = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Soft bounce off the map edge.
  if (ship.x < SHIP.radius) { ship.x = SHIP.radius; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD.width - SHIP.radius) { ship.x = WORLD.width - SHIP.radius; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < SHIP.radius) { ship.y = SHIP.radius; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD.height - SHIP.radius) { ship.y = WORLD.height - SHIP.radius; ship.vy = -Math.abs(ship.vy) * 0.5; }
  return ship.thrusting;
}

// Asteroid collision: push the ship out and dent the hull.
// Returns the damage dealt (0 when no hit).
export function collideAsteroids(ship, asteroids, dt) {
  let damage = 0;
  for (const a of asteroids) {
    a.rot += a.spin * dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    const d = Math.hypot(a.x - ship.x, a.y - ship.y);
    const min = a.r + SHIP.radius;
    if (d < min && d > 0.01) {
      const push = (min - d) / d;
      ship.x -= (a.x - ship.x) * push;
      ship.y -= (a.y - ship.y) * push;
      // Bounce the ship away and slow it.
      ship.vx = -ship.vx * 0.4 + (ship.x - a.x) * 0.6;
      ship.vy = -ship.vy * 0.4 + (ship.y - a.y) * 0.6;
      damage += 9;
      a.vx = -a.vx;
      a.vy = -a.vy;
    }
  }
  return damage;
}
