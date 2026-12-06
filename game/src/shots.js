// Staged states for the maker's screenshots: ?shot=title|explore|scan|win
// puts the game in a fixed, readable pose so each screenshot shows the
// game at its best. Also exposes a snapshot for the play-test driver.
export function applyShot(game, shot) {
  if (!shot) return;
  if (shot === 'title') {
    game.state = 'title';
    game.camera.x = game.world.width / 2;
    game.camera.y = game.world.height / 2;
  } else if (shot === 'explore') {
    game.state = 'play';
    const p = game.world.planets[0]; // Virelle
    game.ship.x = p.x - 260;
    game.ship.y = p.y + 120;
    game.ship.angle = 0.3;
    game.ship.vx = 120;
    game.ship.vy = -30;
    game.ship.fuel = 78;
    game.ship.credits = 100;
    game.log.unshift('Fuel pod collected: +25 fuel, +15 cr.');
    game.log.unshift('Departed Halcyon Station. Virelle dead ahead.');
    game.camera.x = game.ship.x;
    game.camera.y = game.ship.y;
  } else if (shot === 'scan') {
    game.state = 'play';
    const p = game.world.planets[2]; // Thessaly
    game.ship.x = p.x - p.r - 120;
    game.ship.y = p.y + 40;
    game.ship.angle = 0;
    game.ship.fuel = 64;
    game.ship.credits = 160;
    game.scan = { planet: p, t: 0.1, dur: 1.6 };
    game.scanTarget = p;
    game.log.unshift('Found the Ember Lens on Kharis (+60 cr).');
    game.log.unshift('A lens that focuses starlight into a cutting beam.');
    game.log.unshift('Departed Halcyon Station. Scanning Thessaly…');
    game.camera.x = game.ship.x;
    game.camera.y = game.ship.y;
  } else if (shot === 'win') {
    game.state = 'end';
    game.won = true;
    for (const p of game.world.planets) p.scanned = true;
    game.found = 6;
    game.ship.credits = 40 + 6 * 60 + 250;
    game.ship.fuel = 41;
    game.ship.hull = 72;
    game.world.time = 347;
    const home = game.world.stations[0];
    game.ship.x = home.x + 120;
    game.ship.y = home.y + 60;
    game.log.unshift('Found the Glass Heart on Nereid (+60 cr).');
    game.log.unshift('All six relics aboard. Return to Halcyon Station!');
    game.camera.x = game.ship.x;
    game.camera.y = game.ship.y;
  }
}

export function snapshot(game) {
  return {
    state: game.state,
    x: Math.round(game.ship.x),
    y: Math.round(game.ship.y),
    hull: Math.round(game.ship.hull),
    fuel: Math.round(game.ship.fuel),
    credits: game.ship.credits,
    found: game.found,
    log: game.log.slice(0, 3),
  };
}
