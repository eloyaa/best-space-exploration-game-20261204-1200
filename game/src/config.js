// World constants and the fixed layout of the Virelle system.
// Everything here is hand-placed so the map reads the same every load;
// the seeded RNG in random.js only scatters stars and asteroids.
export const WORLD = {
  width: 3600,
  height: 2400,
  seed: 20261204,
};

export const SHIP = {
  radius: 14,
  thrust: 260,
  maxSpeed: 340,
  drag: 0.35,
  turnRate: 3.4,
  fuelBurn: 6.5, // per second of thrust
  scanCost: 4,
  scanRange: 170,
  maxHull: 100,
  maxFuel: 100,
};

export const ECONOMY = {
  startCredits: 40,
  refuelPrice: 12, // credits per full tank at a station
  relicReward: 60, // credits per relic scanned
  podFuel: 25, // fuel gained from a drifting fuel pod
  podCredits: 15,
  winCredits: 250, // bonus for bringing all relics home
};

// Planets: name, position, radius, colour, the relic hidden there, and a line
// of flavour for the discovery log. Coordinates are world units.
export const PLANETS = [
  { name: 'Virelle', x: 600, y: 500, r: 74, color: '#3f8f5f', relic: 'Seed Vault', blurb: 'A vault of pre-collapse crop genomes, still frozen solid.' },
  { name: 'Kharis', x: 1500, y: 380, r: 58, color: '#c96a3b', relic: 'Ember Lens', blurb: 'A lens that focuses starlight into a cutting beam.' },
  { name: 'Thessaly', x: 2400, y: 520, r: 66, color: '#4f7ec9', relic: 'Tide Engine', blurb: 'An engine that drinks a moon\'s tides for power.' },
  { name: 'Morrow', x: 2950, y: 1300, r: 82, color: '#8a6fc0', relic: 'Choir Stone', blurb: 'A stone that hums the old star charts when touched.' },
  { name: 'Iapetus', x: 2100, y: 1750, r: 62, color: '#b8a05a', relic: 'Dust Atlas', blurb: 'A map of every dust road between the stars.' },
  { name: 'Nereid', x: 800, y: 1650, r: 70, color: '#3fa8a0', relic: 'Glass Heart', blurb: 'A heart of solid light, still beating once a minute.' },
];

export const STATIONS = [
  { name: 'Halcyon Station', x: 1800, y: 1200, r: 46, home: true },
  { name: 'Wayfarer Dock', x: 1150, y: 950, r: 38, home: false },
];

export const ASTEROID_BELTS = [
  { x: 1150, y: 1450, rx: 420, ry: 180, count: 26 },
  { x: 2600, y: 950, rx: 380, ry: 160, count: 22 },
];

export const FUEL_PODS = [
  { x: 950, y: 800 }, { x: 2050, y: 900 }, { x: 2750, y: 1750 },
  { x: 1400, y: 2000 }, { x: 3200, y: 700 }, { x: 500, y: 1200 },
];
