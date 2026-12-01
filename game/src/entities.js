// Player and white-bear entities. One clear job: movement, the axe swing,
// bear hunting AI, damage, knockback and the survival meters.
import {
  PLAYER_SPEED, PLAYER_RADIUS, AXE_RANGE, AXE_DAMAGE, AXE_COOLDOWN,
  TREE_HITS, TREE_WOOD, BUSH_BERRIES, CAMPFIRE_WOOD_COST, BEACON_FEED_WOOD,
  BEACON_FEED_FUEL, BEAR_HP, BEAR_DAMAGE, BEAR_SPEED, WARMTH_DRAIN_DAY,
  WARMTH_DRAIN_NIGHT, WARMTH_DRAIN_STORM, WARMTH_FIRE_GAIN, HUNGER_DRAIN,
  BERRY_HUNGER, BERRY_HEAL, STARVE_DAMAGE, FREEZE_DAMAGE, LIGHTHOUSE,
  WORLD_W, WORLD_H, MAX_CAMPFIRES, CAMPFIRE_LIFE,
} from './config.js';
import { nearestTree, nearestBush, nearFire, pickBerry } from './world.js';

export function createPlayer() {
  return {
    x: LIGHTHOUSE.x + 150, y: LIGHTHOUSE.y + 120,
    hp: 100, warmth: 100, hunger: 100,
    wood: 0, berries: 0,
    faceX: 1, faceY: 0,
    swing: 0, swingCooldown: 0, hurtFlash: 0,
    woodChopped: 0, bearsDrivenOff: 0, berriesEaten: 0, firesBuilt: 0,
    steps: 0,
  };
}

export function createBears() {
  return [];
}

export function spawnBear(bears, night, player) {
  const angle = Math.random() * Math.PI * 2;
  const dist = 620 + Math.random() * 160;
  const x = Math.max(60, Math.min(WORLD_W - 60, player.x + Math.cos(angle) * dist));
  const y = Math.max(60, Math.min(WORLD_H - 60, player.y + Math.sin(angle) * dist));
  bears.push({ x, y, hp: BEAR_HP + (night - 1) * 10, speed: BEAR_SPEED + (night - 1) * 12, attackCd: 0, flash: 0, roar: 0 });
}

export function swingAxe(player, world, bears) {
  if (player.swingCooldown > 0) return null;
  player.swingCooldown = AXE_COOLDOWN;
  player.swing = 0.22;
  const px = player.x + player.faceX * 60;
  const py = player.y + player.faceY * 60;
  for (const b of bears) {
    if (Math.hypot(b.x - px, b.y - py) < AXE_RANGE) {
      b.hp -= AXE_DAMAGE;
      b.flash = 0.15;
      const d = Math.max(1, Math.hypot(b.x - player.x, b.y - player.y));
      b.x += ((b.x - player.x) / d) * 70;
      b.y += ((b.y - player.y) / d) * 70;
      if (b.hp <= 0) player.bearsDrivenOff += 1;
      return 'bear';
    }
  }
  const tree = nearestTree(world, player.x + player.faceX * 70, player.y + player.faceY * 70, 110);
  if (tree) {
    tree.hits += 1;
    tree.sway = Math.random() * 6.28;
    if (tree.hits >= TREE_HITS) {
      tree.fallen = true;
      player.wood += TREE_WOOD;
      player.woodChopped += TREE_WOOD;
      return 'tree-fell';
    }
    return 'tree-hit';
  }
  return 'swing';
}

export function gatherAction(player, world) {
  const bush = nearestBush(world, player.x, player.y, 110);
  if (bush) {
    pickBerry(bush);
    player.berries += BUSH_BERRIES;
    return 'berries';
  }
  const dLight = Math.hypot(player.x - LIGHTHOUSE.x, player.y - LIGHTHOUSE.y);
  if (dLight < 190 && player.wood >= BEACON_FEED_WOOD && world.beaconFuel < 100) {
    player.wood -= BEACON_FEED_WOOD;
    world.beaconFuel = Math.min(100, world.beaconFuel + BEACON_FEED_FUEL);
    return 'beacon';
  }
  return null;
}

export function buildCampfire(player, world) {
  if (player.wood < CAMPFIRE_WOOD_COST) return false;
  if (world.campfires.length >= MAX_CAMPFIRES) return false;
  player.wood -= CAMPFIRE_WOOD_COST;
  world.campfires.push({ x: player.x + player.faceX * 80, y: player.y + player.faceY * 80, life: CAMPFIRE_LIFE });
  player.firesBuilt += 1;
  return true;
}

export function eatBerry(player) {
  if (player.berries <= 0) return false;
  player.berries -= 1;
  player.hunger = Math.min(100, player.hunger + BERRY_HUNGER);
  player.hp = Math.min(100, player.hp + BERRY_HEAL);
  player.berriesEaten += 1;
  return true;
}

export function updatePlayer(player, world, input, dt, isNight) {
  const a = input.axis();
  player.x = Math.max(50, Math.min(WORLD_W - 50, player.x + a.x * PLAYER_SPEED * dt));
  player.y = Math.max(50, Math.min(WORLD_H - 50, player.y + a.y * PLAYER_SPEED * dt));
  if (a.x !== 0 || a.y !== 0) {
    player.faceX = a.x;
    player.faceY = a.y;
    player.steps += dt;
  }
  if (player.swingCooldown > 0) player.swingCooldown -= dt;
  if (player.swing > 0) player.swing -= dt;
  if (player.hurtFlash > 0) player.hurtFlash -= dt;
  const warmDrain = world.storm ? WARMTH_DRAIN_STORM : (isNight ? WARMTH_DRAIN_NIGHT : WARMTH_DRAIN_DAY);
  const beaconDark = isNight && world.beaconFuel <= 0;
  player.warmth -= warmDrain * (beaconDark ? 1.6 : 1) * dt;
  if (nearFire(world, player.x, player.y)) player.warmth += WARMTH_FIRE_GAIN * dt;
  player.warmth = Math.max(0, Math.min(100, player.warmth));
  player.hunger = Math.max(0, player.hunger - HUNGER_DRAIN * dt);
  if (player.hunger <= 0) player.hp -= STARVE_DAMAGE * dt;
  if (player.warmth <= 0) player.hp -= FREEZE_DAMAGE * dt;
  player.hp = Math.max(0, player.hp);
  return player.hp <= 0;
}

export function updateBears(bears, player, dt) {
  for (const b of bears) {
    if (b.attackCd > 0) b.attackCd -= dt;
    if (b.flash > 0) b.flash -= dt;
    if (b.roar > 0) b.roar -= dt;
    const dx = player.x - b.x;
    const dy = player.y - b.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    b.x += (dx / d) * b.speed * dt;
    b.y += (dy / d) * b.speed * dt;
    if (d < PLAYER_RADIUS + 46 && b.attackCd <= 0) {
      b.attackCd = 1.0;
      player.hp = Math.max(0, player.hp - BEAR_DAMAGE);
      player.hurtFlash = 0.35;
      const k = 130;
      player.x = Math.max(50, Math.min(WORLD_W - 50, player.x + (dx / d) * k));
      player.y = Math.max(50, Math.min(WORLD_H - 50, player.y + (dy / d) * k));
    }
  }
  return bears.filter((b) => b.hp > 0);
}
