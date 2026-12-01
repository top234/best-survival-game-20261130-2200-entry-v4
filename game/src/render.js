// Canvas rendering. One clear job: draw the world, the lighthouse, the big
// readable hero, the white bear, the aurora storm and the night darkness.
import { VIEW_W, VIEW_H, LIGHTHOUSE, PLAYER_RADIUS } from './config.js';

export function skyColors(t) {
  if (t < 0.45) return { top: '#8fc3e8', bot: '#dceefb', fog: 0 };
  if (t < 0.6) return { top: '#e8875a', bot: '#f7cf9a', fog: 0.08 };
  if (t < 0.75) return { top: '#2c3a6e', bot: '#7a5a8c', fog: 0.22 };
  return { top: '#060a1e', bot: '#101c3f', fog: 0.42 };
}

export function drawWorld(ctx, world, cam, t, timeSec) {
  const sky = skyColors(t);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, sky.top);
  g.addColorStop(1, sky.bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.fillStyle = '#e9f1f8';
  ctx.fillRect(cam.x - 40, cam.y - 40, VIEW_W + 80, VIEW_H + 80);
  for (const d of world.drifts) {
    if (d.x < cam.x - 120 || d.x > cam.x + VIEW_W + 120 || d.y < cam.y - 120 || d.y > cam.y + VIEW_H + 120) continue;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, d.r, d.r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,210,235,0.5)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 6, d.r * 0.9, d.r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const r of world.rocks) {
    ctx.fillStyle = '#7d8aa0';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4f8ff';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y - r.r * 0.3, r.r * 0.8, r.r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const b of world.bushes) {
    ctx.fillStyle = '#2e5d3a';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 26 * b.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f7d4e';
    ctx.beginPath();
    ctx.arc(b.x - 8, b.y - 6, 16 * b.size, 0, Math.PI * 2);
    ctx.fill();
    if (b.berries) {
      ctx.fillStyle = '#d21f3c';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * 14, b.y + Math.sin(a) * 10, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  for (const tr of world.trees) {
    if (tr.fallen) {
      ctx.fillStyle = '#5d4023';
      ctx.fillRect(tr.x - 30, tr.y - 6, 60, 12);
      continue;
    }
    const wob = Math.sin(timeSec * 1.4 + tr.sway) * (world.storm ? 3 : 1);
    const s = tr.size;
    ctx.fillStyle = '#4a2f18';
    ctx.fillRect(tr.x - 5 * s + wob, tr.y, 10 * s, 22 * s);
    ctx.fillStyle = '#14522e';
    for (let k = 0; k < 3; k++) {
      const w = (58 - k * 14) * s;
      const y = tr.y - k * 26 * s;
      ctx.beginPath();
      ctx.moveTo(tr.x + wob - w / 2, y);
      ctx.lineTo(tr.x + wob + w / 2, y);
      ctx.lineTo(tr.x + wob, y - 44 * s);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(tr.x + wob - 18 * s, tr.y - 52 * s);
    ctx.lineTo(tr.x + wob + 18 * s, tr.y - 52 * s);
    ctx.lineTo(tr.x + wob, tr.y - 78 * s);
    ctx.closePath();
    ctx.fill();
    if (tr.hits > 0) {
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tr.x - 20, tr.y - 10);
      ctx.lineTo(tr.x + 20, tr.y - 40);
      ctx.stroke();
    }
  }
  drawLighthouse(ctx, world, t, timeSec);
  for (const f of world.campfires) {
    drawCampfire(ctx, f, timeSec);
  }
  ctx.restore();
}

function drawLighthouse(ctx, world, t, timeSec) {
  const { x, y } = LIGHTHOUSE;
  const night = t >= 0.6;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 58, 95, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8f98';
  ctx.fillRect(x - 70, y + 40, 140, 20);
  ctx.fillStyle = '#f2ede2';
  ctx.fillRect(x - 42, y - 130, 84, 172);
  ctx.fillStyle = '#c23b2e';
  ctx.fillRect(x - 42, y - 96, 84, 34);
  ctx.fillRect(x - 42, y - 28, 84, 34);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(x - 30, y - 168, 60, 42);
  if (world.beaconFuel > 0) {
    const pulse = 0.75 + Math.sin(timeSec * 3) * 0.25;
    ctx.fillStyle = `rgba(255,214,90,${pulse})`;
    ctx.beginPath();
    ctx.arc(x, y - 147, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,90,0.25)';
    ctx.beginPath();
    ctx.arc(x, y - 147, 34, 0, Math.PI * 2);
    ctx.fill();
    if (night) {
      const ang = timeSec * 0.7;
      ctx.save();
      ctx.translate(x, y - 147);
      ctx.rotate(ang);
      const beam = ctx.createLinearGradient(0, 0, 520, 0);
      beam.addColorStop(0, 'rgba(255,230,130,0.5)');
      beam.addColorStop(1, 'rgba(255,230,130,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(520, -70);
      ctx.lineTo(520, 70);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#3a3f46';
    ctx.beginPath();
    ctx.arc(x, y - 147, 15, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCampfire(ctx, f, timeSec) {
  const fl = 1 + Math.sin(timeSec * 9 + f.x) * 0.15;
  ctx.fillStyle = 'rgba(255,140,40,0.20)';
  ctx.beginPath();
  ctx.arc(f.x, f.y, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,180,60,0.30)';
  ctx.beginPath();
  ctx.arc(f.x, f.y, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4023';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y + 8, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(f.x - 16, f.y + 6);
  ctx.quadraticCurveTo(f.x - 10, f.y - 34 * fl, f.x, f.y - 44 * fl);
  ctx.quadraticCurveTo(f.x + 10, f.y - 34 * fl, f.x + 16, f.y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(f.x - 9, f.y + 6);
  ctx.quadraticCurveTo(f.x - 5, f.y - 20 * fl, f.x, f.y - 26 * fl);
  ctx.quadraticCurveTo(f.x + 5, f.y - 20 * fl, f.x + 9, f.y + 6);
  ctx.closePath();
  ctx.fill();
}

export function drawPlayer(ctx, player, timeSec) {
  const bob = Math.sin(player.steps * 9) * 3;
  const x = player.x;
  const y = player.y + bob * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, PLAYER_RADIUS + 8, 42, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const flash = player.hurtFlash > 0 && Math.floor(timeSec * 12) % 2 === 0;
  ctx.fillStyle = flash ? '#ffffff' : '#ff7a1a';
  ctx.beginPath();
  ctx.arc(0, 0, PLAYER_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a2d00';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = flash ? '#ffffff' : '#e85d04';
  ctx.beginPath();
  ctx.arc(0, 6, PLAYER_RADIUS - 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe8c2';
  ctx.beginPath();
  ctx.arc(player.faceX * 8, -PLAYER_RADIUS - 12, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a2d00';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.arc(player.faceX * 8, -PLAYER_RADIUS - 26, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#1c2733';
  ctx.beginPath();
  ctx.arc(player.faceX * 8 - 7, -PLAYER_RADIUS - 13, 3, 0, Math.PI * 2);
  ctx.arc(player.faceX * 8 + 7, -PLAYER_RADIUS - 13, 3, 0, Math.PI * 2);
  ctx.fill();
  if (player.swing > 0) {
    const a = Math.atan2(player.faceY, player.faceX);
    ctx.save();
    ctx.rotate(a + (0.22 - player.swing) * 9);
    ctx.strokeStyle = '#c0c8d4';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(PLAYER_RADIUS - 6, 0);
    ctx.lineTo(PLAYER_RADIUS + 52, 0);
    ctx.stroke();
    ctx.fillStyle = '#dfe6ef';
    ctx.beginPath();
    ctx.moveTo(PLAYER_RADIUS + 52, -12);
    ctx.lineTo(PLAYER_RADIUS + 72, 0);
    ctx.lineTo(PLAYER_RADIUS + 52, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.strokeStyle = '#8a6b3f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER_RADIUS - 4, 6);
    ctx.lineTo(PLAYER_RADIUS + 26, 16);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBear(ctx, b, timeSec) {
  const bob = Math.sin(timeSec * 7 + b.x) * 3;
  ctx.save();
  ctx.translate(b.x, b.y + bob * 0.3);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 46, 52, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = b.flash > 0 ? '#ffd9d9' : '#f4f6f8';
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20242c';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-34, -26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.arc(-52, -32, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff2e2e';
  ctx.beginPath();
  ctx.arc(-46, -30, 4, 0, Math.PI * 2);
  ctx.arc(-34, -34, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.arc(-60, -22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = body;
  for (const lx of [-26, 26]) {
    ctx.beginPath();
    ctx.ellipse(lx, 30, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWeather(ctx, world, t, timeSec) {
  const sky = skyColors(t);
  if (t >= 0.6) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) {
      const y = 90 + i * 70 + Math.sin(timeSec * 0.4 + i * 2) * 18;
      const grad = ctx.createLinearGradient(0, y - 26, 0, y + 26);
      grad.addColorStop(0, 'rgba(80,255,170,0)');
      grad.addColorStop(0.5, i === 1 ? 'rgba(120,255,190,0.34)' : 'rgba(150,120,255,0.26)');
      grad.addColorStop(1, 'rgba(80,255,170,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.01 + timeSec * 0.6 + i) * 26);
      for (let x = VIEW_W; x >= 0; x -= 40) ctx.lineTo(x, y + 26 + Math.sin(x * 0.01 + timeSec * 0.6 + i) * 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = `rgba(4,8,26,${sky.fog})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.fillStyle = world.storm ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.85)';
  for (const s of world.snow) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.storm) {
    ctx.fillStyle = 'rgba(220,235,255,0.10)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
