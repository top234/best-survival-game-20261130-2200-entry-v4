// World generation and resources. One clear job: build the snowy island,
// its trees, berry bushes, rocks, campfires and the lighthouse beacon.
import { LIGHTHOUSE, WORLD_W, WORLD_H, BUSH_REGROW } from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld() {
  const rand = mulberry32(20261130);
  const trees = [];
  const bushes = [];
  const rocks = [];
  const drifts = [];
  for (let i = 0; i < 30; i++) {
    const x = 120 + rand() * (WORLD_W - 240);
    const y = 120 + rand() * (WORLD_H - 240);
    if (Math.hypot(x - LIGHTHOUSE.x, y - LIGHTHOUSE.y) < 220) continue;
    trees.push({ x, y, hits: 0, sway: rand() * 6.28, size: 0.85 + rand() * 0.4, fallen: false });
  }
  for (let i = 0; i < 16; i++) {
    const x = 120 + rand() * (WORLD_W - 240);
    const y = 120 + rand() * (WORLD_H - 240);
    if (Math.hypot(x - LIGHTHOUSE.x, y - LIGHTHOUSE.y) < 200) continue;
    bushes.push({ x, y, berries: true, regrow: 0, size: 0.9 + rand() * 0.3 });
  }
  for (let i = 0; i < 22; i++) {
    rocks.push({ x: 80 + rand() * (WORLD_W - 160), y: 80 + rand() * (WORLD_H - 160), r: 12 + rand() * 22 });
  }
  for (let i = 0; i < 60; i++) {
    drifts.push({ x: rand() * WORLD_W, y: rand() * WORLD_H, r: 30 + rand() * 90 });
  }
  return {
    trees, bushes, rocks, drifts,
    campfires: [],
    beaconFuel: 100,
    storm: false,
    stormTimer: 18,
    snow: Array.from({ length: 260 }, () => ({
      x: rand() * 1280, y: rand() * 720, s: 1 + rand() * 3, v: 30 + rand() * 60,
    })),
  };
}

export function nearestTree(world, x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const t of world.trees) {
    if (t.fallen) continue;
    const d = Math.hypot(t.x - x, t.y - y);
    if (d < bestD) { bestD = d; best = t; }
  }
  return best;
}

export function nearestBush(world, x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const b of world.bushes) {
    if (!b.berries) continue;
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best;
}

export function nearFire(world, x, y) {
  if (Math.hypot(x - LIGHTHOUSE.x, y - LIGHTHOUSE.y) < 210 && world.beaconFuel > 0) return true;
  for (const f of world.campfires) {
    if (Math.hypot(x - f.x, y - f.y) < 170) return true;
  }
  return false;
}

export function updateWorld(world, dt, isNight) {
  world.stormTimer -= dt;
  if (world.stormTimer <= 0) {
    world.storm = !world.storm;
    world.stormTimer = world.storm ? 9 + Math.random() * 6 : 16 + Math.random() * 14;
  }
  for (const b of world.bushes) {
    if (!b.berries) {
      b.regrow -= dt;
      if (b.regrow <= 0) b.berries = true;
    }
  }
  for (const f of world.campfires) {
    f.life -= dt;
  }
  world.campfires = world.campfires.filter((f) => f.life > 0);
  const drain = isNight ? 1.5 : 0.5;
  world.beaconFuel = Math.max(0, world.beaconFuel - drain * dt);
  for (const s of world.snow) {
    s.y += s.v * dt * (world.storm ? 2.2 : 1);
    s.x += (world.storm ? 90 : 12) * dt;
    if (s.y > 720) { s.y = -5; s.x = Math.random() * 1280; }
    if (s.x > 1280) s.x = -5;
  }
}

export function pickBerry(bush) {
  bush.berries = false;
  bush.regrow = BUSH_REGROW;
}
