// EMBERFROST II — Survive the White Night. Main loop and game state.
// One clear job: own the state machine (menu / play / win / lose), the
// day-night clock, bear spawning and the frame that ties every module.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, DAY_LENGTH, NIGHT_LENGTH, NIGHTS_TO_WIN } from './config.js';
import { createInput } from './input.js';
import { createWorld, updateWorld } from './world.js';
import { createPlayer, createBears, spawnBear, swingAxe, gatherAction, buildCampfire, eatBerry, updatePlayer, updateBears } from './entities.js';
import { drawWorld, drawPlayer, drawBear, drawWeather } from './render.js';
import { drawHud, drawMenu, drawEnd } from './hud.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const input = createInput(canvas);

const game = {
  state: 'menu',
  day: 1,
  cycleTime: 0,
  isNight: false,
  cycleFrac: 0,
  timeSec: 0,
  player: createPlayer(),
  bears: createBears(),
  world: createWorld(),
  bearsSpawnedTonight: 0,
  toast: '',
  toastTimer: 0,
};

function cycleLength() {
  return DAY_LENGTH + NIGHT_LENGTH;
}

export function resetGame() {
  game.state = 'play';
  game.day = 1;
  game.cycleTime = 0;
  game.isNight = false;
  game.cycleFrac = 0;
  game.player = createPlayer();
  game.bears = createBears();
  game.world = createWorld();
  game.bearsSpawnedTonight = 0;
  game.toast = '';
  game.toastTimer = 0;
}

function setToast(msg) {
  game.toast = msg;
  game.toastTimer = 2.2;
}

function update(dt) {
  game.timeSec += dt;
  if (game.state === 'menu') {
    if (input.wasPressed('Enter') || input.consumeClick()) resetGame();
    return;
  }
  if (game.state === 'win' || game.state === 'lose') {
    if (input.wasPressed('Enter') || input.consumeClick()) resetGame();
    return;
  }
  game.cycleTime += dt;
  const len = cycleLength();
  if (game.cycleTime >= len) {
    game.cycleTime -= len;
    game.day += 1;
    game.bearsSpawnedTonight = 0;
    if (game.day > NIGHTS_TO_WIN) {
      game.state = 'win';
      return;
    }
  }
  game.isNight = game.cycleTime >= DAY_LENGTH;
  game.cycleFrac = game.isNight
    ? (game.cycleTime - DAY_LENGTH) / NIGHT_LENGTH
    : game.cycleTime / DAY_LENGTH;
  if (game.isNight) {
    const want = game.day + (game.world.beaconFuel <= 0 ? 1 : 0);
    if (game.bearsSpawnedTonight < want && game.bears.length < 4) {
      spawnBear(game.bears, game.day, game.player);
      game.bearsSpawnedTonight += 1;
    }
  }
  updateWorld(game.world, dt, game.isNight);
  if (input.wasPressed(' ') || input.wasPressed('Spacebar')) {
    const hit = swingAxe(game.player, game.world, game.bears);
    if (hit === 'bear') setToast('You drove the bear back!');
    if (hit === 'tree-fell') setToast('+4 WOOD — the pine falls!');
    if (hit === 'tree-hit') setToast('Chop! Chop! Chop!');
  }
  if (input.wasPressed('e')) {
    const got = gatherAction(game.player, game.world);
    if (got === 'berries') setToast('+2 BERRIES — press Q to eat one');
    if (got === 'beacon') setToast('The beacon burns bright again!');
  }
  if (input.wasPressed('b')) {
    if (buildCampfire(game.player, game.world)) setToast('Campfire built — warmth is near!');
    else setToast('Need 5 WOOD to build a campfire');
  }
  if (input.wasPressed('q')) {
    if (eatBerry(game.player)) setToast('Ate a berry (+25 hunger)');
  }
  const died = updatePlayer(game.player, game.world, input, dt, game.isNight);
  game.bears = updateBears(game.bears, game.player, dt);
  if (died) game.state = 'lose';
  if (game.toastTimer > 0) game.toastTimer -= dt;
}

function render() {
  const t = game.isNight
    ? 0.6 + 0.4 * game.cycleFrac
    : 0.45 * game.cycleFrac;
  if (game.state === 'menu') {
    drawMenu(ctx, game.timeSec);
    return;
  }
  if (game.state === 'win') { drawEnd(ctx, game, true); return; }
  if (game.state === 'lose') { drawEnd(ctx, game, false); return; }
  const cam = {
    x: Math.max(0, Math.min(WORLD_W - VIEW_W, game.player.x - VIEW_W / 2)),
    y: Math.max(0, Math.min(WORLD_H - VIEW_H, game.player.y - VIEW_H / 2)),
  };
  drawWorld(ctx, game.world, cam, t, game.timeSec);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  for (const b of game.bears) drawBear(ctx, b, game.timeSec);
  drawPlayer(ctx, game.player, game.timeSec);
  ctx.restore();
  drawWeather(ctx, game.world, t, game.timeSec);
  drawHud(ctx, game);
  if (game.toastTimer > 0) {
    ctx.font = 'bold 26px Verdana, sans-serif';
    const tw = ctx.measureText(game.toast).width;
    ctx.fillStyle = 'rgba(6,12,28,0.75)';
    ctx.fillRect((VIEW_W - tw) / 2 - 16, 150, tw + 32, 42);
    ctx.fillStyle = '#ffd23e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(game.toast, VIEW_W / 2, 172);
    ctx.textAlign = 'left';
  }
  if (game.player.hurtFlash > 0) {
    ctx.fillStyle = 'rgba(255,40,40,0.18)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot);
window.EMBERFROST = game;
window.__shotReady = true;
requestAnimationFrame(frame);
