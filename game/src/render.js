// Canvas rendering: starfield, planets, stations, asteroids, the ship,
// and the HUD (fuel, hull, credits, relics, minimap, discovery log).
import { SHIP, PLANETS, WORLD } from './config.js';
import { clamp } from './random.js';

export function drawGame(ctx, game, w, h, opts = {}) {
  const showChrome = opts.chrome !== false; // HUD + name labels; off on title/end screens
  const cam = game.camera;
  const scale = game.scale;
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cam.x, -cam.y);

  // Starfield with a slow twinkle.
  for (const s of game.world.stars) {
    const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(game.world.time * 1.4 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#cfe0ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Stations: ring + spokes, home station in gold.
  for (const s of game.world.stations) {
    ctx.strokeStyle = s.home ? '#e8c15a' : '#7fa8c9';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + game.world.time * 0.15;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * s.r * 0.45, s.y + Math.sin(a) * s.r * 0.45);
      ctx.lineTo(s.x + Math.cos(a) * s.r, s.y + Math.sin(a) * s.r);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    if (showChrome) ctx.fillText(s.name, s.x, s.y - s.r - 14);
  }

  // Planets: shaded disc, crater dots, name, and a scan ring when in range.
  for (const p of game.world.planets) {
    const grad = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.1, p.x, p.y, p.r);
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, '#0a0d18');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.scanned ? '#8dff9e' : 'rgba(220,230,255,0.35)';
    ctx.lineWidth = p.scanned ? 4 : 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.stroke();
    // Craters.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 5; i++) {
      const a = i * 1.9 + p.x * 0.01;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * p.r * 0.45, p.y + Math.sin(a) * p.r * 0.4, p.r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e8ecff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    if (showChrome) ctx.fillText(p.name, p.x, p.y - p.r - 12);
    if (p.scanned && showChrome) {
      ctx.fillStyle = '#8dff9e';
      ctx.font = '16px sans-serif';
      ctx.fillText(`✓ ${p.relic}`, p.x, p.y + p.r + 24);
    }
  }

  // Scan-range hint ring around the nearest unscanned planet.
  if (game.scanTarget) {
    ctx.strokeStyle = 'rgba(141,255,158,0.7)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(game.scanTarget.x, game.scanTarget.y, game.scanTarget.r + SHIP.scanRange, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Asteroids: grey polygons.
  ctx.fillStyle = '#6d7280';
  for (const a of game.world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const rr = a.r * (0.75 + ((i * 37) % 10) / 40);
      if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Fuel pods: green diamonds.
  for (const pod of game.world.pods) {
    if (pod.taken) continue;
    ctx.fillStyle = '#37d67a';
    ctx.save();
    ctx.translate(pod.x, pod.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
    ctx.fillStyle = '#eafff2';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('F', pod.x, pod.y + 5);
  }

  // The ship: a little arrow hull with a flame when thrusting.
  const ship = game.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-SHIP.radius, 5);
    ctx.lineTo(-SHIP.radius - 16 - Math.random() * 8, 0);
    ctx.lineTo(-SHIP.radius, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath();
  ctx.moveTo(SHIP.radius + 6, 0);
  ctx.lineTo(-SHIP.radius, 10);
  ctx.lineTo(-SHIP.radius * 0.5, 0);
  ctx.lineTo(-SHIP.radius, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9fd8ff';
  ctx.beginPath();
  ctx.arc(2, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Scan beam while a scan runs.
  if (game.scan) {
    const p = game.scan.planet;
    const k = game.scan.t / game.scan.dur;
    ctx.strokeStyle = `rgba(141,255,158,${0.9 - k * 0.4})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.strokeStyle = '#8dff9e';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 10 + k * 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();

  if (showChrome) drawHud(ctx, game, w, h);
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(10,14,28,0.75)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, (w - 4) * clamp(frac, 0, 1), h - 4);
  ctx.strokeStyle = 'rgba(220,230,255,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#e8ecff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 6, y + h / 2 + 5);
}

export function drawHud(ctx, game, w, h) {
  const ship = game.ship;
  const pad = 16;

  // Top-left: fuel, hull, credits, relics.
  bar(ctx, pad, pad, 220, 22, ship.fuel / SHIP.maxFuel, '#37d67a', `FUEL ${Math.round(ship.fuel)}`);
  bar(ctx, pad, pad + 28, 220, 22, ship.hull / SHIP.maxHull, '#e85d5d', `HULL ${Math.round(ship.hull)}`);
  ctx.fillStyle = '#e8ecff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`◈ ${ship.credits} cr`, pad, pad + 76);
  ctx.fillText(`✦ Relics ${game.found} / ${PLANETS.length}`, pad, pad + 100);

  // Top-right: minimap.
  const mw = 190;
  const mh = (mw * WORLD.height) / WORLD.width;
  const mx = w - mw - pad;
  const my = pad;
  ctx.fillStyle = 'rgba(10,14,28,0.75)';
  ctx.fillRect(mx - 6, my - 6, mw + 12, mh + 12);
  ctx.strokeStyle = 'rgba(220,230,255,0.5)';
  ctx.strokeRect(mx - 6, my - 6, mw + 12, mh + 12);
  const sx = mw / WORLD.width;
  const sy = mh / WORLD.height;
  for (const p of game.world.planets) {
    ctx.fillStyle = p.scanned ? '#8dff9e' : p.color;
    ctx.beginPath();
    ctx.arc(mx + p.x * sx, my + p.y * sy, p.scanned ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of game.world.stations) {
    ctx.fillStyle = s.home ? '#e8c15a' : '#7fa8c9';
    ctx.fillRect(mx + s.x * sx - 3, my + s.y * sy - 3, 6, 6);
  }
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath();
  ctx.arc(mx + ship.x * sx, my + ship.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Bottom-left: discovery log.
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  let ly = h - pad - game.log.length * 20;
  ctx.fillStyle = 'rgba(10,14,28,0.6)';
  ctx.fillRect(pad - 8, ly - 22, 560, game.log.length * 20 + 28);
  ctx.fillStyle = '#9fb4d8';
  ctx.fillText('— DISCOVERY LOG —', pad, ly - 4);
  game.log.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#d8ffe2' : '#b9c6de';
    ctx.fillText(line, pad, ly + 18 + i * 20);
  });

  // Bottom-right: controls hint.
  ctx.fillStyle = 'rgba(232,236,255,0.75)';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Arrows/WASD thrust · mouse steer · E scan · F refuel · P pause · M mute · R restart', w - pad, h - pad);

  // Scan progress, top centre where the log panel cannot cover it.
  if (game.scan) {
    const k = game.scan.t / game.scan.dur;
    const bw = 260;
    ctx.fillStyle = 'rgba(10,14,28,0.8)';
    ctx.fillRect(w / 2 - bw / 2, 16, bw, 26);
    ctx.fillStyle = '#8dff9e';
    ctx.fillRect(w / 2 - bw / 2 + 2, 18, (bw - 4) * k, 22);
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(6,19,10,0.9)';
    ctx.strokeText(`SCANNING ${game.scan.planet.name}…`, w / 2, 34);
    ctx.fillStyle = '#e8ecff';
    ctx.fillText(`SCANNING ${game.scan.planet.name}…`, w / 2, 34);
  }
}

// Title screen over the live starfield (no HUD or labels behind the text).
export function drawTitle(ctx, game, w, h) {
  drawGame(ctx, game, w, h, { chrome: false });
  ctx.fillStyle = 'rgba(4,6,14,0.72)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('STARLIGHT SALVAGE', w / 2, h / 2 - 120);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '22px sans-serif';
  ctx.fillText('Six lost relics. One small ship. A whole system to cross.', w / 2, h / 2 - 78);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#b9c6de';
  ctx.fillText('Thrust with arrows / WASD or hold the mouse ahead of the ship.', w / 2, h / 2 - 20);
  ctx.fillText('Fly close to a planet and press E to scan it. Refuel at stations with F.', w / 2, h / 2 + 8);
  ctx.fillText('Find all six relics, then fly home to Halcyon Station.', w / 2, h / 2 + 36);
  ctx.fillStyle = '#8dff9e';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press ENTER or click to launch', w / 2, h / 2 + 96);
}

// End screen: win (all relics home) or loss (hull or fuel gone).
export function drawEnd(ctx, game, w, h, won) {
  drawGame(ctx, game, w, h, { chrome: false });
  ctx.fillStyle = 'rgba(4,6,14,0.78)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  if (won) {
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText('ALL RELICS HOME', w / 2, h / 2 - 90);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`The Kestrel docks at Halcyon with ${game.found} relics and ${game.ship.credits} credits.`, w / 2, h / 2 - 44);
    ctx.fillText(`Time ${Math.floor(game.world.time / 60)}:${String(Math.floor(game.world.time % 60)).padStart(2, '0')} · Hull ${Math.round(game.ship.hull)}% · Fuel ${Math.round(game.ship.fuel)}%`, w / 2, h / 2 - 8);
  } else {
    ctx.fillStyle = '#ff7a7a';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText(game.ship.hull <= 0 ? 'HULL BREACH' : 'OUT OF FUEL', w / 2, h / 2 - 90);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`The Kestrel drifts dark with ${game.found} of 6 relics found.`, w / 2, h / 2 - 44);
  }
  ctx.fillStyle = '#8dff9e';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Press R to fly again', w / 2, h / 2 + 60);
}
