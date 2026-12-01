// Screenshot staging. One clear job: put the real game into a chosen,
// readable moment for the maker's screenshots (?shot=menu|play|bear|end).
// Every staged frame is still drawn by the game's own render code.
import { LIGHTHOUSE } from './config.js';

export function applyShot(game, name) {
  if (name === 'menu') {
    game.state = 'menu';
    return;
  }
  if (name === 'play') {
    game.state = 'play';
    game.day = 1;
    game.cycleTime = 8;
    game.player.x = LIGHTHOUSE.x + 170;
    game.player.y = LIGHTHOUSE.y + 150;
    game.player.wood = 6;
    game.player.berries = 3;
    game.player.hp = 100;
    game.player.warmth = 92;
    game.player.hunger = 84;
    game.world.campfires.push({ x: LIGHTHOUSE.x + 60, y: LIGHTHOUSE.y + 190, life: 55 });
    game.world.beaconFuel = 88;
    game.world.storm = false;
    const t = game.world.trees.find((tr) => !tr.fallen);
    if (t) { t.x = game.player.x + 150; t.y = game.player.y - 60; t.hits = 1; }
    return;
  }
  if (name === 'bear') {
    game.state = 'play';
    game.day = 2;
    game.cycleTime = 52;
    game.player.x = LIGHTHOUSE.x + 120;
    game.player.y = LIGHTHOUSE.y + 140;
    game.player.hp = 71;
    game.player.warmth = 42;
    game.player.hunger = 58;
    game.player.wood = 4;
    game.player.berries = 1;
    game.player.faceX = 1;
    game.player.faceY = 0;
    game.player.swing = 0.2;
    game.world.beaconFuel = 61;
    game.world.storm = true;
    game.world.campfires.push({ x: LIGHTHOUSE.x - 40, y: LIGHTHOUSE.y + 210, life: 40 });
    game.bears = [{ x: game.player.x + 150, y: game.player.y + 10, hp: 20, speed: 125, attackCd: 0, flash: 0.12, roar: 0 }];
    return;
  }
  if (name === 'end') {
    game.state = 'win';
    game.day = 4;
    game.player.woodChopped = 34;
    game.player.bearsDrivenOff = 5;
    game.player.firesBuilt = 3;
    game.player.berriesEaten = 6;
  }
}
