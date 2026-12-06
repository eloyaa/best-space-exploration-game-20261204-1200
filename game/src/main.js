// Starlight Salvage — game loop and state machine.
// States: title → play → end (won or lost). Pause with P.
import { buildWorld, planetInScanRange, stationInDockRange } from './world.js';
import { newShip, stepShip, collideAsteroids } from './ship.js';
import { newLog, logLine, tryScan, stepScan, tryRefuel, collectPods } from './scan.js';
import { setMuted, isMuted, setEngine, sfxScan, sfxFound, sfxHit, sfxPickup, sfxWin, sfxLose } from './audio.js';
import { newInput, bindInput, mouseWorld } from './input.js';
import { drawGame, drawTitle, drawEnd } from './render.js';
import { applyShot, snapshot } from './shots.js';
import { SHIP, PLANETS, ECONOMY } from './config.js';
import { clamp } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const input = newInput();
bindInput(input, canvas, onKey);

const game = {
  world: buildWorld(),
  ship: newShip(),
  log: newLog(),
  state: 'title',
  paused: false,
  won: false,
  found: 0,
  scan: null,
  scanTarget: null,
  camera: { x: 1800, y: 1200 },
  scale: 1,
  damageFlash: 0,
};

logLine(game.log, 'Welcome aboard the Kestrel, salvager.');
logLine(game.log, 'Six relics sleep on six planets. Bring them home.');

function onKey(code) {
  if (code === 'Enter' && game.state === 'title') {
    game.state = 'play';
    return;
  }
  if (code === 'KeyR' && (game.state === 'end' || game.state === 'play')) {
    restart();
    return;
  }
  if (code === 'KeyM') {
    setMuted(!isMuted());
    return;
  }
  if (code === 'KeyP' && game.state === 'play') {
    game.paused = !game.paused;
    return;
  }
  if (game.state !== 'play' || game.paused) return;
  if (code === 'KeyE') {
    const p = tryScan(game);
    if (p) sfxScan();
  }
  if (code === 'KeyF') {
    const msg = tryRefuel(game);
    if (msg) logLine(game.log, msg);
  }
}

canvas.addEventListener('click', () => {
  if (game.state === 'title') game.state = 'play';
});

function restart() {
  game.world = buildWorld();
  game.ship = newShip();
  game.log = newLog();
  game.state = 'play';
  game.paused = false;
  game.won = false;
  game.found = 0;
  game.scan = null;
  game.scanTarget = null;
  logLine(game.log, 'Welcome aboard the Kestrel, salvager.');
  logLine(game.log, 'Six relics sleep on six planets. Bring them home.');
}

function update(dt) {
  game.world.time += dt;
  for (const p of game.world.planets) if (p.scanned) p.scanT += dt;

  if (input.mouse.down) {
    game.ship.steerTarget = mouseWorld(input, game.camera, game.scale);
  } else if (!input.keys.has('ArrowUp') && !input.keys.has('KeyW')) {
    game.ship.steerTarget = null;
  }

  const thrusting = stepShip(game.ship, input.keys, dt);
  setEngine(thrusting && game.state === 'play');

  const dmg = collideAsteroids(game.ship, game.world.asteroids, dt);
  if (dmg > 0) {
    game.ship.hull = Math.max(0, game.ship.hull - dmg * dt * 3);
    game.damageFlash = 0.25;
    sfxHit();
    if (game.ship.hull <= 0) return endGame(false);
  }
  if (game.damageFlash > 0) game.damageFlash -= dt;

  if (collectPods(game)) sfxPickup();

  const done = stepScan(game, dt);
  if (done) {
    sfxFound();
    if (game.found >= PLANETS.length) {
      logLine(game.log, 'All six relics aboard. Return to Halcyon Station!');
    }
  }

  game.scanTarget = planetInScanRange(game.world, game.ship.x, game.ship.y, SHIP.scanRange);

  // Win: all relics found and docked at the home station.
  if (game.found >= PLANETS.length) {
    const home = game.world.stations[0];
    if (Math.hypot(home.x - game.ship.x, home.y - game.ship.y) < home.r + 90) {
      game.ship.credits += ECONOMY.winCredits;
      return endGame(true);
    }
  }

  // Loss: out of fuel and adrift (no thrust possible) or hull gone.
  if (game.ship.fuel <= 0 && Math.hypot(game.ship.vx, game.ship.vy) < 4 && !stationInDockRange(game.world, game.ship.x, game.ship.y)) {
    return endGame(false);
  }

  // Camera follows the ship, clamped to the world.
  const vw = canvas.width / game.scale / 2;
  const vh = canvas.height / game.scale / 2;
  game.camera.x = clamp(game.ship.x, vw, game.world.width - vw);
  game.camera.y = clamp(game.ship.y, vh, game.world.height - vh);
}

function endGame(won) {
  game.state = 'end';
  game.won = won;
  setEngine(false);
  if (won) sfxWin();
  else sfxLose();
}

function frame(t) {
  const dt = Math.min(0.05, (t - (frame.last ?? t)) / 1000);
  frame.last = t;
  if (game.state === 'play' && !game.paused) update(dt);
  else if (game.state === 'title') game.world.time += dt;

  if (game.state === 'title') drawTitle(ctx, game, canvas.width, canvas.height);
  else if (game.state === 'end') drawEnd(ctx, game, canvas.width, canvas.height, game.won);
  else drawGame(ctx, game, canvas.width, canvas.height);

  if (game.damageFlash > 0) {
    ctx.fillStyle = `rgba(255,60,60,${game.damageFlash * 0.8})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (game.paused) {
    ctx.fillStyle = 'rgba(4,6,14,0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press P to resume', canvas.width / 2, canvas.height / 2);
  }
  requestAnimationFrame(frame);
}

// Staged screenshot state (?shot=title|explore|scan|win) and a snapshot
// handle the play-test driver can read.
const params = new URLSearchParams(location.search);
applyShot(game, params.get('shot'));
window.__starlight = {
  snapshot: () => snapshot(game),
  state: () => game.state,
};
requestAnimationFrame(frame);
