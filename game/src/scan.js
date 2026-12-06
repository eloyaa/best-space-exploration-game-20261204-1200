// Scanning and the discovery log. A scan costs power, takes a moment, and
// then writes the planet's relic into the log and pays its reward.
import { SHIP, ECONOMY } from './config.js';
import { planetInScanRange, stationInDockRange } from './world.js';

export function newLog() {
  return [];
}

export function logLine(log, text) {
  log.unshift(text);
  if (log.length > 7) log.length = 7;
}

// Try to start a scan. Returns the planet being scanned, or null when
// nothing is in range, already scanned, or the ship cannot pay the cost.
export function tryScan(game) {
  if (game.scan) return null;
  const p = planetInScanRange(game.world, game.ship.x, game.ship.y, SHIP.scanRange);
  if (!p) return null;
  if (game.ship.fuel < SHIP.scanCost) {
    logLine(game.log, 'Scan failed: not enough fuel to power the array.');
    return null;
  }
  game.ship.fuel -= SHIP.scanCost;
  game.scan = { planet: p, t: 0, dur: 1.6 };
  return p;
}

// Advance an in-progress scan. Returns the finished planet, or null.
export function stepScan(game, dt) {
  if (!game.scan) return null;
  game.scan.t += dt;
  if (game.scan.t < game.scan.dur) return null;
  const p = game.scan.planet;
  game.scan = null;
  p.scanned = true;
  p.scanT = 0;
  game.ship.credits += ECONOMY.relicReward;
  game.found += 1;
  logLine(game.log, `Found the ${p.relic} on ${p.name} (+${ECONOMY.relicReward} cr).`);
  logLine(game.log, p.blurb);
  return p;
}

// Refuel at a docked station. Returns a message for the log, or null.
export function tryRefuel(game) {
  const s = stationInDockRange(game.world, game.ship.x, game.ship.y);
  if (!s) return null;
  if (game.ship.fuel >= SHIP.maxFuel - 0.5) return 'Tanks already full.';
  if (game.ship.credits < ECONOMY.refuelPrice) {
    return `Refuel costs ${ECONOMY.refuelPrice} cr — you have ${game.ship.credits}.`;
  }
  game.ship.credits -= ECONOMY.refuelPrice;
  game.ship.fuel = SHIP.maxFuel;
  return `Refuelled at ${s.name} (-${ECONOMY.refuelPrice} cr).`;
}

// Collect a fuel pod the ship drifts over. Returns true when one was taken.
export function collectPods(game) {
  for (const pod of game.world.pods) {
    if (pod.taken) continue;
    if (Math.hypot(pod.x - game.ship.x, pod.y - game.ship.y) < 46) {
      pod.taken = true;
      game.ship.fuel = Math.min(SHIP.maxFuel, game.ship.fuel + ECONOMY.podFuel);
      game.ship.credits += ECONOMY.podCredits;
      logLine(game.log, `Fuel pod collected: +${ECONOMY.podFuel} fuel, +${ECONOMY.podCredits} cr.`);
      return true;
    }
  }
  return false;
}
