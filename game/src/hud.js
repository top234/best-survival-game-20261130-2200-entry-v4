// Heads-up display, menus and end screens. One clear job: everything the
// player reads — big bars, big numbers, the day clock and the prompts.
import { VIEW_W, VIEW_H, NIGHTS_TO_WIN, CAMPFIRE_WOOD_COST, BEACON_FEED_WOOD } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bar(ctx, x, y, w, h, frac, fill, label, value) {
  ctx.fillStyle = 'rgba(6,12,28,0.72)';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 12);
  ctx.fill();
  ctx.fillStyle = '#20242c';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = fill;
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(10, w * frac), h, 8);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12, y + h / 2 + 1);
  ctx.textAlign = 'right';
  ctx.fillText(String(Math.ceil(value)), x + w - 12, y + h / 2 + 1);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, game) {
  const p = game.player;
  const w = game.world;
  ctx.fillStyle = '#060c1c';
  ctx.fillRect(0, 0, VIEW_W, 84);
  bar(ctx, 24, 18, 220, 26, p.hp / 100, p.hp < 30 ? '#ff3b30' : '#37d67a', '❤ HEALTH', p.hp);
  const warmCol = p.warmth < 30 ? '#ff3b30' : '#ff9f1c';
  bar(ctx, 258, 18, 220, 26, p.warmth / 100, warmCol, '🔥 WARMTH', p.warmth);
  const hungCol = p.hunger < 30 ? '#ff3b30' : '#ffd23e';
  bar(ctx, 492, 18, 220, 26, p.hunger / 100, hungCol, '🍖 HUNGER', p.hunger);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.textAlign = 'center';
  const phase = game.isNight ? '🌙 NIGHT' : '☀️ DAY';
  ctx.fillText(`DAY ${game.day} / ${NIGHTS_TO_WIN}  •  ${phase}`, 890, 32);
  ctx.fillStyle = '#20242c';
  roundRect(ctx, 740, 56, 300, 12, 6);
  ctx.fill();
  ctx.fillStyle = game.isNight ? '#7aa2ff' : '#ffd23e';
  roundRect(ctx, 740, 56, 300 * game.cycleFrac, 12, 6);
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`🪵 ${p.wood}   🫐 ${p.berries}`, 1256, 30);
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillStyle = w.beaconFuel > 25 ? '#ffe08a' : '#ff6b5e';
  ctx.textAlign = 'right';
  ctx.fillText(`🗼 BEACON ${Math.ceil(w.beaconFuel)}%`, 1256, 62);
  ctx.textAlign = 'left';
  if (w.storm || game.isNight) {
    const warn = w.storm ? '❄️ AURORA STORM — GET TO A FIRE!' : '🐻 BEARS HUNT AT NIGHT';
    ctx.font = 'bold 24px Verdana, sans-serif';
    const ww = ctx.measureText(warn).width;
    ctx.fillStyle = 'rgba(6,12,28,0.78)';
    roundRect(ctx, (VIEW_W - ww) / 2 - 18, 96, ww + 36, 40, 12);
    ctx.fill();
    ctx.fillStyle = w.storm ? '#bfe3ff' : '#ffb3ab';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(warn, VIEW_W / 2, 117);
    ctx.textAlign = 'left';
  }
  drawPrompt(ctx, game);
  drawInventory(ctx, p);
}

function drawPrompt(ctx, game) {
  const p = game.player;
  const w = game.world;
  let msg = '';
  const dLight = Math.hypot(p.x - 1300, p.y - 900);
  const nearTree = w.trees.some((t) => !t.fallen && Math.hypot(t.x - p.x, t.y - p.y) < 130);
  const nearBush = w.bushes.some((b) => b.berries && Math.hypot(b.x - p.x, b.y - p.y) < 110);
  const nearBear = game.bears.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < 200);
  if (nearBear) msg = '⚔️ SPACE — SWING YOUR AXE AT THE BEAR!';
  else if (nearTree) msg = '🪓 SPACE — CHOP THIS PINE (3 HITS = 4 WOOD)';
  else if (nearBush) msg = '🫐 E — GATHER BERRIES';
  else if (dLight < 190 && p.wood >= BEACON_FEED_WOOD && w.beaconFuel < 100) msg = `🗼 E — FEED THE BEACON (${BEACON_FEED_WOOD} WOOD)`;
  else if (p.wood >= CAMPFIRE_WOOD_COST) msg = `🔥 B — BUILD A CAMPFIRE (${CAMPFIRE_WOOD_COST} WOOD)`;
  else if (p.berries > 0) msg = '🍎 Q — EAT A BERRY';
  else if (game.isNight && p.warmth < 45) msg = '🥶 YOU ARE FREEZING — FIND FIRE OR THE LIGHTHOUSE!';
  else msg = 'WASD / ARROWS — MOVE  •  SPACE — CHOP & FIGHT  •  E — GATHER';
  ctx.font = 'bold 24px Verdana, sans-serif';
  const tw = ctx.measureText(msg).width;
  ctx.fillStyle = 'rgba(6,12,28,0.72)';
  roundRect(ctx, (VIEW_W - tw) / 2 - 18, VIEW_H - 52, tw + 36, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(msg, VIEW_W / 2, VIEW_H - 31);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, p) {
  const slots = [
    ['🪓 AXE', 'ready'],
    [`🪵 WOOD ×${p.wood}`, p.wood > 0 ? 'ready' : 'empty'],
    [`🫐 BERRY ×${p.berries}`, p.berries > 0 ? 'ready' : 'empty'],
    ['🔥 FIRE', 'ready'],
  ];
  ctx.font = 'bold 19px Verdana, sans-serif';
  slots.forEach((s, i) => {
    const x = 24 + i * 158;
    const y = VIEW_H - 108;
    ctx.fillStyle = s[1] === 'ready' ? 'rgba(6,12,28,0.72)' : 'rgba(6,12,28,0.4)';
    roundRect(ctx, x, y, 146, 44, 10);
    ctx.fill();
    ctx.strokeStyle = s[1] === 'ready' ? '#ffd23e' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s[0], x + 73, y + 23);
    ctx.textAlign = 'left';
  });
}

export function drawMenu(ctx, timeSec) {
  ctx.fillStyle = '#060a1e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 3; i++) {
    const y = 120 + i * 80 + Math.sin(timeSec * 0.4 + i * 2) * 14;
    const grad = ctx.createLinearGradient(0, y - 22, 0, y + 22);
    grad.addColorStop(0, 'rgba(80,255,170,0)');
    grad.addColorStop(0.5, 'rgba(120,255,190,0.30)');
    grad.addColorStop(1, 'rgba(80,255,170,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - 22, VIEW_W, 44);
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px Verdana, sans-serif';
  ctx.fillText('EMBERFROST II', VIEW_W / 2, 210);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 40px Verdana, sans-serif';
  ctx.fillText('— SURVIVE THE WHITE NIGHT —', VIEW_W / 2, 268);
  ctx.fillStyle = '#dceefb';
  ctx.font = '26px Verdana, sans-serif';
  ctx.fillText('Keep the lighthouse beacon burning. Chop wood, eat berries,', VIEW_W / 2, 340);
  ctx.fillText('build campfires — and drive off the white bears for 3 nights.', VIEW_W / 2, 378);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('WASD / ARROWS move   •   SPACE chop & fight   •   E gather / feed beacon', VIEW_W / 2, 448);
  ctx.fillText('B build campfire (5 wood)   •   Q eat a berry', VIEW_W / 2, 486);
  const pulse = 0.6 + Math.sin(timeSec * 4) * 0.4;
  ctx.fillStyle = `rgba(255,210,62,${pulse})`;
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText('▶  PRESS ENTER TO PLAY', VIEW_W / 2, 580);
  ctx.fillStyle = '#9fb6d8';
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('Survive until the dawn of Day 4. If your health reaches zero, the night wins.', VIEW_W / 2, 640);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, game, won) {
  ctx.fillStyle = won ? 'rgba(8,32,20,0.82)' : 'rgba(16,8,28,0.85)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#ffd23e' : '#ff6b5e';
  ctx.font = 'bold 54px Verdana, sans-serif';
  ctx.fillText(won ? '☀️ DAWN BREAKS — YOU SURVIVED!' : '🌙 THE WHITE NIGHT CLAIMS YOU', VIEW_W / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = '32px Verdana, sans-serif';
  ctx.fillText(
    won ? 'Three nights by the lighthouse fire. The bears retreat. You live.' : 'Your fire went out in the storm. The snow keeps your story now.',
    VIEW_W / 2, 292,
  );
  const p = game.player;
  ctx.font = 'bold 28px Verdana, sans-serif';
  ctx.fillText(`NIGHTS SURVIVED  ${game.day - (won ? 1 : 0)} / ${NIGHTS_TO_WIN}`, VIEW_W / 2, 380);
  ctx.fillText(`🪵 WOOD CHOPPED ${p.woodChopped}    🐻 BEARS DRIVEN OFF ${p.bearsDrivenOff}`, VIEW_W / 2, 428);
  ctx.fillText(`🔥 CAMPFIRES BUILT ${p.firesBuilt}    🫐 BERRIES EATEN ${p.berriesEaten}`, VIEW_W / 2, 476);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 32px Verdana, sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY AGAIN', VIEW_W / 2, 580);
  ctx.textAlign = 'left';
}
